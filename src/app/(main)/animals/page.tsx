

import { AnimalDataTable } from '@/components/admin/animals/animal-data-table';
import { columns } from '@/components/admin/animals/columns';
import { PageHeader } from '@/components/shared/page-header';
import { getAnimalsWithOwners, getCustomersOnly, getBreeds, getLocations, getFarmerById, getFarmers } from '@/services/firestore';
import { MOCK_ADMIN_USER } from '@/lib/constants';
import type { UserRole, Customer } from '@/lib/types';

export default async function AnimalsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  // In a real app, farmerId and role would come from the logged-in user's session
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id; 
  const role = (searchParams?.role as UserRole) || MOCK_ADMIN_USER.role;
  const isSuperAdmin = role === 'super_admin';

  const [animals, customers, breeds, locations, allFarmers] = await Promise.all([
    getAnimalsWithOwners(farmerId), 
    getCustomersOnly(farmerId), 
    getBreeds(farmerId),
    getLocations(farmerId),
    isSuperAdmin ? getFarmers() : Promise.resolve([]),
  ]);

  let allOwners: Customer[] = [...customers];
  
  if (isSuperAdmin) {
    // If super admin, we need all farmers to be potential owners
    const farmers = await getFarmers();
    allOwners = [...allOwners, ...farmers];
  } else {
    // If a farmer, they can only be an owner themselves
    const currentFarmer = await getFarmerById(farmerId);
    if (currentFarmer) {
      allOwners.push(currentFarmer);
    }
  }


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
        farmers={allFarmers}
      />
    </div>
  );
}
