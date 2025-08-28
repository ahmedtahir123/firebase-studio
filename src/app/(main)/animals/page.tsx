

import { AnimalDataTable } from '@/components/admin/animals/animal-data-table';
import { columns } from '@/components/admin/animals/columns';
import { PageHeader } from '@/components/shared/page-header';
import { getAnimalsWithOwners, getCustomers, getBreeds, getLocations } from '@/services/firestore';
import { MOCK_ADMIN_USER } from '@/lib/constants';

export default async function AnimalsPage() {
  // In a real app, farmerId would come from the logged-in user's session
  const farmerId = MOCK_ADMIN_USER.id; 

  const [animals, customers, breeds, locations] = await Promise.all([
    getAnimalsWithOwners(), // This needs to be scoped to the farmer
    getCustomers(), // This needs to be scoped to the farmer
    getBreeds(farmerId),
    getLocations(farmerId),
  ]);

  // TODO: Filter animals, customers by farmerId

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My Animals"
        description="Comprehensive management of all your livestock."
      />
      <AnimalDataTable columns={columns} data={animals} owners={customers} breeds={breeds} locations={locations} farmerId={farmerId} />
    </div>
  );
}
