

import { AnimalDataTable } from '@/components/admin/animals/animal-data-table';
import { columns } from '@/components/admin/animals/columns';
import { PageHeader } from '@/components/shared/page-header';
import { getAnimalsWithOwners, getCustomersOnly, getBreeds, getLocations, getFarmers } from '@/services/firestore';
import { MOCK_ADMIN_USER } from '@/lib/constants';
import type { UserRole } from '@/lib/types';

export default async function AnimalsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  // In a real app, farmerId and role would come from the logged-in user's session
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id; 
  const role = (searchParams?.role as UserRole) || MOCK_ADMIN_USER.role;

  const [animals, customers, breeds, locations, farmers] = await Promise.all([
    getAnimalsWithOwners(farmerId), 
    getCustomersOnly(farmerId), 
    getBreeds(farmerId),
    getLocations(farmerId),
    // We need all farmers to find the currently logged-in one to add to the owners list
    getFarmers(),
  ]);

  // Combine customers and farmers into a single "owners" list for the dropdown
  const allOwners = [...customers, ...farmers];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My Animals"
        description="Comprehensive management of all your livestock."
      />
      <AnimalDataTable 
        columns={columns} 
        data={animals} 
        owners={allOwners} 
        breeds={breeds} 
        locations={locations} 
        farmerId={farmerId}
        role={role}
      />
    </div>
  );
}
