// app/equipment/page.tsx

import { getEquipment } from '@/lib/actions';
import Link from 'next/link';
import EquipmentRowActions from './equipment-row-actions';

// Don't prerender this page - it depends on database
export const dynamic = 'force-dynamic';

export default async function EquipmentPage() {
  const equipment = await getEquipment();
  const activeCount = equipment.filter((e) => !e.isScrapped).length;
  const scrapCount = equipment.filter((e) => e.isScrapped).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Equipment Assets</h1>
          <p className="mt-2 text-sm text-gray-600">
            Centralized view of all equipment across your operations
          </p>
        </div>
      </div>

      {/* Asset Overview Section Label */}
      <div className="pt-2">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
          Asset Overview
        </p>
      </div>

      {/* Summary Stats - Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Assets Card */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-blue-400">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Total Assets
              </p>
              <p className="mt-4 text-5xl font-bold text-gray-900">
                {equipment.length}
              </p>
            </div>
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
        </div>

        {/* Active Card */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-green-400">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Active
              </p>
              <p className="mt-4 text-5xl font-bold text-gray-900">
                {activeCount}
              </p>
            </div>
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Scrapped Card */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-red-400">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Scrapped
              </p>
              <p className="mt-4 text-5xl font-bold text-gray-900">
                {scrapCount}
              </p>
            </div>
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Equipment Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        {/* Table Header with Context */}
        <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="text-lg font-bold text-gray-900">Asset Inventory</h2>
          <p className="text-xs text-gray-500 mt-1">Click on any equipment to view detailed maintenance history</p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 border-b border-gray-300">
              <tr>
                <th className="px-6 py-4 text-left">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Equipment</span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Serial Number</span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Location & Team</span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Status</span>
                </th>
                <th className="px-6 py-4 text-right">
                  <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {equipment.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <svg
                        className="h-16 w-16 text-gray-300 mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                        />
                      </svg>
                      <p className="text-lg font-semibold text-gray-900 mb-1">
                        No equipment assets found
                      </p>
                      <p className="text-sm text-gray-500">
                        Start by adding your first equipment to the system
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                equipment.map((item) => (
                  <tr
                    key={item.id}
                    className={`transition-all hover:bg-blue-50 border-l-4 ${
                      item.isScrapped
                        ? 'border-l-gray-300 opacity-60'
                        : 'border-l-blue-400 hover:border-l-blue-600'
                    }`}
                  >
                    {/* Equipment Name + Department */}
                    <td className="px-6 py-5">
                      <Link
                        href={`/equipment/${item.id}`}
                        className={`block group ${
                          item.isScrapped ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <p className={`text-sm font-bold transition-colors ${
                          item.isScrapped
                            ? 'text-gray-500'
                            : 'text-gray-900 group-hover:text-blue-700'
                        }`}>
                          {item.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1.5">
                          {item.department}
                        </p>
                      </Link>
                    </td>

                    {/* Serial Number */}
                    <td className="px-6 py-5">
                      <code className="inline-block px-3 py-1.5 bg-gray-100 text-gray-700 text-xs rounded font-mono">
                        {item.serialNumber}
                      </code>
                    </td>

                    {/* Location + Maintenance Team */}
                    <td className="px-6 py-5">
                      <div>
                        <p className="text-sm font-medium text-gray-900 flex items-center gap-2">
                          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {item.location}
                        </p>
                        <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-2">
                          <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 12H9m6 0H9m0 0H6m3 0v3m0-3V6" />
                          </svg>
                          {item.maintenanceTeam.name}
                        </p>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-5">
                      {item.isScrapped ? (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-100 border border-red-200">
                          <div className="w-2 h-2 rounded-full bg-red-500" />
                          <span className="text-xs font-semibold text-red-800">Scrapped</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-100 border border-green-200">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                          <span className="text-xs font-semibold text-green-800">Active</span>
                        </div>
                      )}
                    </td>

                    {/* Row Actions */}
                    <td className="px-6 py-5 text-right">
                      <EquipmentRowActions equipment={item} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Info */}
        {equipment.length > 0 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 text-xs text-gray-600">
            Showing <strong>{equipment.length}</strong> equipment asset{equipment.length !== 1 ? 's' : ''} • {activeCount} active • {scrapCount} scrapped
          </div>
        )}
      </div>
    </div>
  );
}