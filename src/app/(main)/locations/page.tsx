
// This is a new file: src/app/(main)/locations/page.tsx
import { PageHeader } from '@/components/shared/page-header';
import { getLocations } from '@/services/firestore';
import { LocationDataTable } from '@/components/admin/locations/location-data-table';
import { columns } from '@/components/admin/locations/columns';
import { MOCK_ADMIN_USER } from '@/lib/constants';

export default async function LocationsPage() {
  // In a real app, farmerId would come from the logged-in user's session
  const farmerId = MOCK_ADMIN_USER.id;
  const locations = await getLocations(farmerId);
  
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Location Management"
        description="Manage barns, pens, and other locations on your farm."
      />
      <LocationDataTable columns={columns} data={locations} farmerId={farmerId} />
    </div>
  );
}
