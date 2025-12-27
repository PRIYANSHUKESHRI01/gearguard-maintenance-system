// app/requests/kanban-board.tsx
'use client';

import { useState } from 'react';
import { RequestStatus } from '@prisma/client';
import { updateRequestStatus, deleteMaintenanceRequest } from '@/lib/actions';
import { isRequestOverdue } from '@/lib/utils';
import ActionMenu from './action-menu';
import RequestEditModal from './request-edit-modal';

type Request = {
  id: string;
  subject: string;
  status: RequestStatus;
  scheduledDate: Date | null;
  equipment: { name: string };
  assignedTechnician: { id: string; name: string } | null;
  assignedTechnicianId?: string | null;
};

const STATUS_CONFIG = {
  [RequestStatus.NEW]: {
    title: 'New',
    color: 'bg-blue-50 border-blue-200',
    badgeColor: 'bg-blue-100 text-blue-800',
  },
  [RequestStatus.IN_PROGRESS]: {
    title: 'In Progress',
    color: 'bg-yellow-50 border-yellow-200',
    badgeColor: 'bg-yellow-100 text-yellow-800',
  },
  [RequestStatus.REPAIRED]: {
    title: 'Repaired',
    color: 'bg-green-50 border-green-200',
    badgeColor: 'bg-green-100 text-green-800',
  },
};

interface KanbanBoardProps {
  requests: Request[];
  onRequestDeleted?: (requestId: string) => void;
  onRequestUpdated?: (request: Request) => void;
}

export default function KanbanBoard({ requests, onRequestDeleted, onRequestUpdated }: KanbanBoardProps) {
  const [items, setItems] = useState(requests);
  const [updating, setUpdating] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editingRequest, setEditingRequest] = useState<Request | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const handleStatusChange = async (
    requestId: string,
    newStatus: RequestStatus
  ) => {
    setUpdating(requestId);

    try {
      // If moving to REPAIRED, prompt for duration
      let durationHours: number | undefined;
      if (newStatus === RequestStatus.REPAIRED) {
        const duration = prompt('Enter duration in hours:');
        if (duration) {
          durationHours = parseFloat(duration);
          if (isNaN(durationHours)) {
            alert('Invalid duration');
            return;
          }
        }
      }

      await updateRequestStatus({
        id: requestId,
        status: newStatus,
        durationHours,
      });

      // Update local state
      const updatedItem = { ...items.find((item) => item.id === requestId)!, status: newStatus };
      setItems((prev) =>
        prev.map((item) =>
          item.id === requestId ? updatedItem : item
        )
      );

      // Notify parent component
      if (onRequestUpdated) {
        onRequestUpdated(updatedItem);
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  const handleDeleteRequest = async (requestId: string) => {
    if (!confirm('Are you sure you want to delete this request?')) {
      return;
    }

    setDeleting(requestId);

    try {
      await deleteMaintenanceRequest(requestId);

      // Update local state
      setItems((prev) => prev.filter((item) => item.id !== requestId));

      // Notify parent component
      if (onRequestDeleted) {
        onRequestDeleted(requestId);
      }
    } catch (error) {
      console.error('Failed to delete request:', error);
      alert('Failed to delete request');
    } finally {
      setDeleting(null);
    }
  };

  const handleEditClick = (request: Request) => {
    setEditingRequest(request);
    setEditModalOpen(true);
  };

  const handleEditSave = (updated: Request) => {
    // Update local state
    setItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );

    // Notify parent component
    if (onRequestUpdated) {
      onRequestUpdated(updated);
    }

    setEditModalOpen(false);
  };

  const getRequestsByStatus = (status: RequestStatus) =>
    items.filter(
      (r) =>
        r.status === status &&
        r.status !== RequestStatus.SCRAP // Don't show scrapped in kanban
    );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {[RequestStatus.NEW, RequestStatus.IN_PROGRESS, RequestStatus.REPAIRED].map(
        (status) => {
          const config = STATUS_CONFIG[status];
          const statusRequests = getRequestsByStatus(status);

          return (
            <div key={status} className="flex flex-col">
              {/* Column Header */}
              <div className="mb-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                    {config.title}
                  </h3>
                  <span className="text-sm font-medium text-gray-500">
                    {statusRequests.length}
                  </span>
                </div>
              </div>

              {/* Cards Container */}
              <div className="flex-1 space-y-3 min-h-[200px]">
                {statusRequests.length === 0 ? (
                  <div
                    className={`${config.color} border-2 border-dashed rounded-lg p-8 text-center`}
                  >
                    <p className="text-sm text-gray-500">No requests</p>
                  </div>
                ) : (
                  statusRequests.map((request) => {
                    const overdue = isRequestOverdue(
                      request.scheduledDate,
                      request.status
                    );

                    return (
                      <div
                        key={request.id}
                        className={`${config.color} border-2 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow ${
                          updating === request.id ? 'opacity-50' : ''
                        }`}
                      >
                        {/* Card Header with Title and Action Menu */}
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            {/* Overdue Badge */}
                            {isRequestOverdue(request.scheduledDate, request.status) && (
                              <div className="mb-2">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                  <svg
                                    className="mr-1 h-3 w-3"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  Overdue
                                </span>
                              </div>
                            )}
                            <h4 className="text-sm font-medium text-gray-900">
                              {request.subject}
                            </h4>
                          </div>
                          {/* Action Menu */}
                          <ActionMenu
                            onEdit={() => handleEditClick(request)}
                            onDelete={() => handleDeleteRequest(request.id)}
                            isDeleting={deleting === request.id}
                          />
                        </div>

                        <div className="space-y-1.5 text-xs text-gray-600">
                          <div className="flex items-center">
                            <svg
                              className="mr-1.5 h-3.5 w-3.5 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                              />
                            </svg>
                            {request.equipment.name}
                          </div>

                          {request.assignedTechnician && (
                            <div className="flex items-center">
                              <svg
                                className="mr-1.5 h-3.5 w-3.5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                />
                              </svg>
                              {request.assignedTechnician.name}
                            </div>
                          )}

                          {request.scheduledDate && (
                            <div className="flex items-center">
                              <svg
                                className="mr-1.5 h-3.5 w-3.5 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                              {new Date(request.scheduledDate).toLocaleDateString()}
                            </div>
                          )}
                        </div>

                        {/* Action Buttons for Status Transitions */}
                        <div className="mt-3 pt-3 border-t border-gray-200 flex gap-2">
                          {status === RequestStatus.NEW && (
                            <button
                              onClick={() =>
                                handleStatusChange(
                                  request.id,
                                  RequestStatus.IN_PROGRESS
                                )
                              }
                              disabled={updating === request.id}
                              className="flex-1 px-3 py-1.5 text-xs font-medium text-yellow-700 bg-yellow-100 rounded hover:bg-yellow-200 disabled:opacity-50"
                            >
                              Start Work
                            </button>
                          )}

                          {status === RequestStatus.IN_PROGRESS && (
                            <button
                              onClick={() =>
                                handleStatusChange(
                                  request.id,
                                  RequestStatus.REPAIRED
                                )
                              }
                              disabled={updating === request.id}
                              className="flex-1 px-3 py-1.5 text-xs font-medium text-green-700 bg-green-100 rounded hover:bg-green-200 disabled:opacity-50"
                            >
                              Mark Repaired
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        }
      )}
      {/* Edit Modal */}
      {editingRequest && (
        <RequestEditModal
          request={editingRequest}
          isOpen={editModalOpen}
          onClose={() => {
            setEditModalOpen(false);
            setEditingRequest(null);
          }}
          onSave={handleEditSave}
        />
      )}
    </div>
  );
}