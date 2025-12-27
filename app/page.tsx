// app/page.tsx

import Link from 'next/link';
import {
  getEquipment,
  getMaintenanceRequests,
} from '@/lib/actions';
import { isRequestOverdue } from '@/lib/utils';
import { RequestStatus, RequestType } from '@prisma/client';

// Don't prerender this page - it depends on database
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [equipment, requests] = await Promise.all([
    getEquipment(),
    getMaintenanceRequests(),
  ]);

  // Calculate stats
  const activeEquipment = equipment.filter((e) => !e.isScrapped).length;
  const scrappedEquipment = equipment.filter((e) => e.isScrapped).length;

  const newRequests = requests.filter((r) => r.status === RequestStatus.NEW).length;
  const inProgressRequests = requests.filter(
    (r) => r.status === RequestStatus.IN_PROGRESS
  ).length;
  const repairedRequests = requests.filter(
    (r) => r.status === RequestStatus.REPAIRED
  ).length;

  const overdueRequests = requests.filter((r) =>
    isRequestOverdue(r.scheduledDate, r.status)
  ).length;

  const upcomingPreventive = requests.filter((r) => {
    if (r.type !== RequestType.PREVENTIVE || !r.scheduledDate) return false;
    const scheduled = new Date(r.scheduledDate);
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    return scheduled >= today && scheduled <= nextWeek;
  }).length;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome to GearGuard
        </h1>
        <p className="mt-2 text-gray-600">
          Your enterprise maintenance management solution
        </p>
      </div>

      {/* Key Metrics */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">
          Performance Dashboard
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Active Equipment"
            value={activeEquipment}
            context={`${scrappedEquipment} retired`}
            icon="equipment"
            color="blue"
            href="/equipment"
          />
          <MetricCard
            title="Open Requests"
            value={newRequests + inProgressRequests}
            context={`${inProgressRequests} in progress`}
            icon="requests"
            color="yellow"
            href="/requests"
          />
          <MetricCard
            title="Overdue Tasks"
            value={overdueRequests}
            context="Requires attention"
            icon="alert"
            color="red"
            href="/requests"
            isAlert={true}
          />
          <MetricCard
            title="Upcoming Preventive"
            value={upcomingPreventive}
            context="Scheduled this week"
            icon="calendar"
            color="green"
            href="/calendar"
          />
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Equipment Status */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Equipment Status
            </h2>
            <p className="text-xs text-gray-500 mt-1">Asset health overview</p>
          </div>
          <div className="space-y-3">
            <StatusBar
              label="Active"
              value={activeEquipment}
              total={equipment.length}
              color="green"
            />
            <StatusBar
              label="Scrapped"
              value={scrappedEquipment}
              total={equipment.length}
              color="red"
            />
          </div>
        </div>

        {/* Request Status */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Request Status
            </h2>
            <p className="text-xs text-gray-500 mt-1">Request lifecycle distribution</p>
          </div>
          <div className="space-y-3">
            <StatusBar
              label="New"
              value={newRequests}
              total={requests.length}
              color="blue"
            />
            <StatusBar
              label="In Progress"
              value={inProgressRequests}
              total={requests.length}
              color="yellow"
            />
            <StatusBar
              label="Repaired"
              value={repairedRequests}
              total={requests.length}
              color="green"
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-b from-white to-gray-50 rounded-lg border border-gray-200 p-6">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Quick Actions
          </h2>
          <p className="text-xs text-gray-500 mt-1">Common operations</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/requests"
            className="flex items-center p-4 border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 hover:shadow-sm transition-all"
          >
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-900">
                New Request
              </p>
              <p className="text-xs text-gray-500">
                Create maintenance request
              </p>
            </div>
          </Link>

          <Link
            href="/equipment"
            className="flex items-center p-4 border-2 border-gray-200 rounded-lg hover:border-green-400 hover:bg-green-50 hover:shadow-sm transition-all"
          >
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-900">
                View Equipment
              </p>
              <p className="text-xs text-gray-500">
                Browse all assets
              </p>
            </div>
          </Link>

          <Link
            href="/calendar"
            className="flex items-center p-4 border-2 border-gray-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 hover:shadow-sm transition-all"
          >
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-900">
                Schedule Preventive
              </p>
              <p className="text-xs text-gray-500">
                Plan maintenance
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  context,
  icon,
  color,
  href,
  isAlert = false,
}: {
  title: string;
  value: number;
  context?: string;
  icon: string;
  color: string;
  href: string;
  isAlert?: boolean;
}) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    green: 'bg-green-50 text-green-600 border-green-200',
  };

  return (
    <Link
      href={href}
      className={`bg-white rounded-lg border p-6 transition-all hover:shadow-md ${
        isAlert 
          ? 'border-red-300 hover:border-red-400' 
          : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
          {context && (
            <p className="mt-3 text-xs text-gray-500">{context}</p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center border-2 flex-shrink-0 ${colorClasses[color as keyof typeof colorClasses]}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {icon === 'equipment' && (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            )}
            {icon === 'requests' && (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            )}
            {icon === 'alert' && (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            )}
            {icon === 'calendar' && (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            )}
          </svg>
        </div>
      </div>
    </Link>
  );
}

function StatusBar({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const percentage = total > 0 ? (value / total) * 100 : 0;

  const colorClasses = {
    blue: 'bg-blue-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
    green: 'bg-green-500',
  };

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-gray-600">
          {value} / {total}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${colorClasses[color as keyof typeof colorClasses]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}