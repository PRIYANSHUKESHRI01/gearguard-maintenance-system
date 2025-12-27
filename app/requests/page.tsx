// app/requests/page.tsx

import { getMaintenanceRequests } from '@/lib/actions';
import RequestsClientWrapper from './requests-client-wrapper';

// Don't prerender this page - it depends on database
export const dynamic = 'force-dynamic';

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ equipment?: string }>;
}) {
  const params = await searchParams;
  let requests = await getMaintenanceRequests();

  // Filter by equipment if specified
  if (params.equipment) {
    requests = requests.filter(
      (r) => r.equipmentId === params.equipment
    );
  }

  return <RequestsClientWrapper initialRequests={requests} />;
}