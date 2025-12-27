// app/teams/page.tsx

import { getMaintenanceTeams } from '@/lib/actions';
import TeamCard from './team-card';

// Don't prerender this page - it depends on database
export const dynamic = 'force-dynamic';

export default async function TeamsPage() {
  const teams = await getMaintenanceTeams();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Maintenance Teams
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Manage teams and view assigned technicians
        </p>
      </div>

      {/* Teams Grid */}
      {teams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <svg
              className="w-6 h-6 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
          <p className="mt-2 text-sm font-semibold text-gray-900">
            No teams found
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Get started by creating your first maintenance team
          </p>
        </div>
      )}
    </div>
  );
}