// app/calendar/page.tsx

import { getMaintenanceRequests } from '@/lib/actions';
import { RequestType } from '@prisma/client';
import CalendarView from './calendar-view';

// Don't prerender this page - it depends on database
export const dynamic = 'force-dynamic';

export default async function CalendarPage() {
  const allRequests = await getMaintenanceRequests();

  // Filter only preventive requests with scheduled dates
  const preventiveRequests = allRequests.filter(
    (r) => r.type === RequestType.PREVENTIVE && r.scheduledDate
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Preventive Maintenance Calendar
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View and schedule preventive maintenance tasks
        </p>
      </div>

      {/* Calendar */}
      <CalendarView requests={preventiveRequests} />
    </div>
  );
}