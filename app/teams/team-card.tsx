'use client';

import { useState } from 'react';

interface Team {
  id: string;
  name: string;
  technicians: { id: string; name: string }[];
  equipment: { id: string; department: string }[];
}

interface TeamCardProps {
  team: Team;
}

export default function TeamCard({ team }: TeamCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Get unique departments for context
  const departments = team.equipment ? Array.from(
    new Set(team.equipment.map((e) => e.department))
  ).filter(Boolean) : [];
  const equipmentCount = team.equipment ? team.equipment.length : 0;

  const getAvatarColor = (index: number) => {
    const colors = [
      'bg-blue-100 text-blue-600',
      'bg-green-100 text-green-600',
      'bg-purple-100 text-purple-600',
      'bg-orange-100 text-orange-600',
      'bg-red-100 text-red-600',
      'bg-pink-100 text-pink-600',
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all overflow-hidden">
      {/* Team Header with Actions */}
      <div className="px-6 py-5 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {team.name}
            </h3>
            {departments.length > 0 ? (
              <p className="mt-2 text-xs text-gray-500">
                Manages {departments.slice(0, 2).join(', ')}
                {departments.length > 2 ? ` +${departments.length - 2} more` : ''}
              </p>
            ) : (
              <p className="mt-2 text-xs text-gray-400 italic">
                No equipment assigned
              </p>
            )}
          </div>

          {/* Menu Button */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              aria-label="Team options"
            >
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M10.5 1.5H9.5V3.5H10.5V1.5ZM10.5 8.5H9.5V10.5H10.5V8.5ZM10.5 15.5H9.5V17.5H10.5V15.5Z" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <a
                  href={`/teams?view=${team.id}`}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 border-b border-gray-100 first:rounded-t-lg"
                  onClick={() => setMenuOpen(false)}
                >
                  View Details
                </a>
                <a
                  href={`/requests?team=${team.id}`}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 last:rounded-b-lg"
                  onClick={() => setMenuOpen(false)}
                >
                  View Requests
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Team Stats */}
      <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="text-xs text-gray-500 font-medium">Technicians</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {team.technicians.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium">Equipment</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {equipmentCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium">Depts</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {departments.length}
          </p>
        </div>
      </div>

      {/* Technicians List */}
      <div className="px-6 py-4">
        {team.technicians.length === 0 ? (
          <p className="text-sm text-gray-500 italic text-center py-3">
            No technicians assigned yet
          </p>
        ) : (
          <ul className="space-y-0">
            {team.technicians.map((tech, index) => (
              <li
                key={tech.id}
                className="flex items-center px-3 py-2.5 -mx-3 rounded hover:bg-gray-50 transition-colors"
              >
                <div className="flex-shrink-0">
                  <div
                    className={`h-8 w-8 rounded-full flex items-center justify-center font-medium text-sm ${getAvatarColor(
                      index
                    )}`}
                  >
                    {tech.name.charAt(0).toUpperCase()}
                  </div>
                </div>
                <div className="ml-3 flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {tech.name}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
