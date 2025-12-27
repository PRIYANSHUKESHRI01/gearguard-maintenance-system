'use client';

import { useState } from 'react';
import { RequestStatus } from '@prisma/client';
import KanbanBoard from './kanban-board';
import CreateRequestButton from './create-request-button';

type Request = {
  id: string;
  subject: string;
  status: RequestStatus;
  scheduledDate: Date | null;
  equipment: { name: string };
  assignedTechnician: { id: string; name: string } | null;
  assignedTechnicianId?: string | null;
  type?: any;
  createdAt?: Date;
};

export default function RequestsClientWrapper({
  initialRequests,
}: {
  initialRequests: Request[];
}) {
  const [requests, setRequests] = useState<Request[]>(initialRequests);

  const handleRequestCreated = (newRequest: Request) => {
    // Optimistic UI update - add new request immediately
    setRequests((prev) => [newRequest, ...prev]);
  };

  const handleRequestDeleted = (requestId: string) => {
    // Optimistic UI update - remove deleted request
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
  };

  const handleRequestUpdated = (updatedRequest: Request) => {
    // Optimistic UI update - replace updated request
    setRequests((prev) =>
      prev.map((r) => (r.id === updatedRequest.id ? updatedRequest : r))
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Maintenance Requests
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and manage all maintenance work
          </p>
        </div>
        <CreateRequestButton onRequestCreated={handleRequestCreated} />
      </div>

      {/* Kanban Board */}
      <KanbanBoard
        requests={requests}
        onRequestDeleted={handleRequestDeleted}
        onRequestUpdated={handleRequestUpdated}
      />
    </div>
  );
}
