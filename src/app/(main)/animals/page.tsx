

import { AnimalDataTable } from '@/components/admin/animals/animal-data-table';
import { columns } from '@/components/admin/animals/columns';
import { PageHeader } from '@/components/shared/page-header';
import { getAnimalsWithOwners, getCustomersOnly, getBreeds, getLocations } from '@/services/firestore';
import { MOCK_ADMIN_USER } from '@/lib/constants';

export default async function AnimalsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  // In a real app, farmerId would come from the logged-in user's session
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id; 

  const [animals, customers, breeds, locations] = await Promise.all([
    getAnimalsWithOwners(farmerId), 
    getCustomersOnly(farmerId), 
    getBreeds(farmerId),
    getLocations(farmerId),
  ]);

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
