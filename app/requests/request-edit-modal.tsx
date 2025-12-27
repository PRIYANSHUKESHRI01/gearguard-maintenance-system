'use client';

import { useState, useEffect } from 'react';
import { RequestStatus } from '@prisma/client';
import { updateMaintenanceRequest, getTechnicians } from '@/lib/actions';

type Request = {
  id: string;
  subject: string;
  status: RequestStatus;
  scheduledDate: Date | null;
  assignedTechnicianId?: string | null;
  assignedTechnician: { id: string; name: string } | null;
  equipment: { name: string };
};

interface RequestEditModalProps {
  request: Request;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: Request) => void;
}

export default function RequestEditModal({
  request,
  isOpen,
  onClose,
  onSave,
}: RequestEditModalProps) {
  const [subject, setSubject] = useState(request.subject);
  const [status, setStatus] = useState(request.status);
  const [scheduledDate, setScheduledDate] = useState(
    request.scheduledDate ? new Date(request.scheduledDate).toISOString().split('T')[0] : ''
  );
  const [assignedTechnicianId, setAssignedTechnicianId] = useState(
    request.assignedTechnicianId || ''
  );
  const [technicians, setTechnicians] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadTechnicians();
    }
  }, [isOpen]);

  const loadTechnicians = async () => {
    try {
      const data = await getTechnicians();
      setTechnicians(data);
    } catch (error) {
      console.error('Failed to load technicians:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updated = await updateMaintenanceRequest({
        id: request.id,
        subject: subject !== request.subject ? subject : undefined,
        status: status !== request.status ? status : undefined,
        scheduledDate: scheduledDate
          ? new Date(scheduledDate)
          : request.scheduledDate
            ? undefined
            : null,
        assignedTechnicianId:
          assignedTechnicianId !== (request.assignedTechnicianId || '')
            ? assignedTechnicianId || null
            : undefined,
      });

      onSave(updated);
      onClose();
    } catch (error: any) {
      alert(error.message || 'Failed to update request');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        {/* Backdrop */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          onClick={onClose}
        />

        {/* Modal */}
        <div className="relative inline-block w-full max-w-lg p-6 my-8 text-left align-middle transition-all transform bg-white shadow-xl rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Edit Maintenance Request</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Equipment (read-only info) */}
            <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Equipment
              </label>
              <p className="text-sm font-medium text-gray-900 mt-1">
                {request.equipment.name}
              </p>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subject *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as RequestStatus)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={RequestStatus.NEW}>New</option>
                <option value={RequestStatus.IN_PROGRESS}>In Progress</option>
                <option value={RequestStatus.REPAIRED}>Repaired</option>
              </select>
            </div>

            {/* Scheduled Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Scheduled Date
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Assigned Technician */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assigned Technician
              </label>
              <select
                value={assignedTechnicianId}
                onChange={(e) => setAssignedTechnicianId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Unassigned</option>
                {technicians.map((tech) => (
                  <option key={tech.id} value={tech.id}>
                    {tech.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
