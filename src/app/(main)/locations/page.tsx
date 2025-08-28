
import { PageHeader } from '@/components/shared/page-header';
import { getLocations } from '@/services/firestore';
import { LocationDataTable } from '@/components/admin/locations/location-data-table';
import { columns } from '@/components/admin/locations/columns';
import { MOCK_ADMIN_USER } from '@/lib/constants';
import type { UserRole } from '@/lib/types';

export default async function LocationsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  // In a real app, this would come from the logged in user's session
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id;
  const role = (searchParams?.role as UserRole) || MOCK_ADMIN_USER.role;

  const locations = await getLocations(farmerId);
  
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Location Management"
        description="Manage barns, pens, and other locations on your farm."
      />
      <LocationDataTable columns={columns} data={locations} farmerId={farmerId} role={role} />
    </div>
  );
}
