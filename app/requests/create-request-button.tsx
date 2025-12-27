// app/requests/create-request-button.tsx
'use client';

import { useState, useEffect } from 'react';
import { RequestType } from '@prisma/client';
import {
  createMaintenanceRequest,
  getEquipment,
  getEquipmentWithTeam,
} from '@/lib/actions';
import { useRouter } from 'next/navigation';

export default function CreateRequestButton({ onRequestCreated }: { onRequestCreated?: (request: any) => void }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [equipment, setEquipment] = useState<any[]>([]);

  // Form state
  const [subject, setSubject] = useState('');
  const [type, setType] = useState<RequestType>(RequestType.CORRECTIVE);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState('');
  const [autoFilledTeam, setAutoFilledTeam] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadEquipment();
    }
  }, [isOpen]);

  const loadEquipment = async () => {
    const data = await getEquipment();
    // Filter out scrapped equipment
    setEquipment(data.filter((e) => !e.isScrapped));
  };

  /**
   * CRITICAL AUTO-FILL LOGIC:
   * When equipment is selected, automatically fetch and set maintenance team
   */
  const handleEquipmentChange = async (equipmentId: string) => {
    setSelectedEquipmentId(equipmentId);
    
    if (equipmentId) {
      try {
        const equipmentData = await getEquipmentWithTeam(equipmentId);
        setAutoFilledTeam(equipmentData.maintenanceTeamName);
      } catch (error) {
        console.error('Failed to fetch equipment team:', error);
        setAutoFilledTeam('');
      }
    } else {
      setAutoFilledTeam('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!subject || !selectedEquipmentId) {
      alert('Please fill in all required fields');
      return;
    }

    if (type === RequestType.PREVENTIVE && !scheduledDate) {
      alert('Scheduled date is required for preventive maintenance');
      return;
    }

    setLoading(true);

    try {
      const createdRequest = await createMaintenanceRequest({
        subject,
        type,
        equipmentId: selectedEquipmentId,
        scheduledDate: scheduledDate ? new Date(scheduledDate) : undefined,
      });

      // Reset form
      setSubject('');
      setType(RequestType.CORRECTIVE);
      setSelectedEquipmentId('');
      setAutoFilledTeam('');
      setScheduledDate('');
      setIsOpen(false);

      // Emit the newly created request to parent for optimistic UI update
      if (onRequestCreated && createdRequest) {
        onRequestCreated(createdRequest);
      } else {
        // Fallback to full page refresh if no callback
        router.refresh();
      }
    } catch (error: any) {
      alert(error.message || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
      >
        <svg
          className="mr-2 h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
        New Request
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            {/* Backdrop */}
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setIsOpen(false)}
            />

            {/* Modal */}
            <div className="relative inline-block w-full max-w-lg p-6 my-8 text-left align-middle transition-all transform bg-white shadow-xl rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Create Maintenance Request
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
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
                    placeholder="Describe the maintenance issue"
                    required
                  />
                </div>

                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type *
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as RequestType)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={RequestType.CORRECTIVE}>
                      Corrective (Breakdown)
                    </option>
                    <option value={RequestType.PREVENTIVE}>
                      Preventive (Scheduled)
                    </option>
                  </select>
                </div>

                {/* Equipment (with auto-fill logic) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Equipment *
                  </label>
                  <select
                    value={selectedEquipmentId}
                    onChange={(e) => handleEquipmentChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select equipment...</option>
                    {equipment.map((eq) => (
                      <option key={eq.id} value={eq.id}>
                        {eq.name} ({eq.serialNumber})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Auto-filled Maintenance Team */}
                {autoFilledTeam && (
                  <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                    <div className="flex items-center">
                      <svg
                        className="h-5 w-5 text-blue-400 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <div className="text-sm">
                        <span className="font-medium text-blue-900">
                          Auto-assigned team:
                        </span>
                        <span className="text-blue-700 ml-1">
                          {autoFilledTeam}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Scheduled Date (required for preventive) */}
                {type === RequestType.PREVENTIVE && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Scheduled Date *
                    </label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Create Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}