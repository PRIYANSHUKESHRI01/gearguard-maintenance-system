// app/equipment/[id]/page.tsx

import { getEquipmentById } from '@/lib/actions';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { RequestStatus } from '@prisma/client';

// Don't prerender this page - it depends on database
export const dynamic = 'force-dynamic';

export default async function EquipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const equipment = await getEquipmentById(id);

  if (!equipment) {
    notFound();
  }

  const openRequests = equipment.maintenanceRequests.filter(
    (r) =>
      r.status === RequestStatus.NEW || r.status === RequestStatus.IN_PROGRESS
  );

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex" aria-label="Breadcrumb">
        <ol className="flex items-center space-x-2">
          <li>
            <Link
              href="/equipment"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Equipment
            </Link>
          </li>
          <li>
            <span className="text-sm text-gray-400">/</span>
          </li>
          <li>
            <span className="text-sm font-medium text-gray-900">
              {equipment.name}
            </span>
          </li>
        </ol>
      </nav>

      {/* Header with Status */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {equipment.name}
          </h1>
          <p className="mt-1 text-sm text-gray-500">{equipment.serialNumber}</p>
        </div>
        {equipment.isScrapped && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
            Scrapped
          </span>
        )}
      </div>

      {/* Smart Button - Maintenance Requests */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-medium text-gray-900">
              Maintenance Requests
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {openRequests.length} open request{openRequests.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Link
            href={`/requests?equipment=${equipment.id}`}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            View All Requests ({equipment.maintenanceRequests.length})
          </Link>
        </div>
      </div>

      {/* Equipment Details */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium text-gray-900">
            Equipment Information
          </h2>
        </div>
        <div className="px-6 py-4">
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Department</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {equipment.department}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">
                Assigned Employee
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {equipment.assignedEmployee}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Location</dt>
              <dd className="mt-1 text-sm text-gray-900">{equipment.location}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">
                Maintenance Team
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {equipment.maintenanceTeam.name}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Purchase Date</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {new Date(equipment.purchaseDate).toLocaleDateString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">
                Warranty End Date
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {new Date(equipment.warrantyEndDate).toLocaleDateString()}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Recent Maintenance History */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium text-gray-900">
            Recent Maintenance History
          </h2>
        </div>
        {equipment.maintenanceRequests.length === 0 ? (
          <div className="px-6 py-8 text-center">
            <p className="text-sm text-gray-500">
              No maintenance requests recorded yet
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {equipment.maintenanceRequests.slice(0, 5).map((request) => (
              <div key={request.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {request.subject}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {request.assignedTechnician
                        ? `Assigned to ${request.assignedTechnician.name}`
                        : 'Unassigned'}
                    </p>
                  </div>
                  <div className="ml-4 flex items-center space-x-3">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        request.status === RequestStatus.NEW
                          ? 'bg-blue-100 text-blue-800'
                          : request.status === RequestStatus.IN_PROGRESS
                          ? 'bg-yellow-100 text-yellow-800'
                          : request.status === RequestStatus.REPAIRED
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {request.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}