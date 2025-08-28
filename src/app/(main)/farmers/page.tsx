
// This is a new file: src/app/(main)/farmers/page.tsx
import { PageHeader } from '@/components/shared/page-header';
import { getFarmers, getAnimals, getCustomersOnly } from '@/services/firestore';
import { FarmerDataTable } from '@/components/admin/farmers/farmer-data-table';
import { columns } from '@/components/admin/farmers/columns';
import type { FarmerWithCounts } from '@/lib/types';
import { MOCK_ADMIN_USER } from '@/lib/constants';

export default async function FarmersPage() {
  const [farmers, allAnimals, allCustomers] = await Promise.all([
    getFarmers(),
    getAnimals(MOCK_ADMIN_USER.id), // Fetch all animals
    getCustomersOnly(MOCK_ADMIN_USER.id) // Fetch all customers
  ]);

  const farmerData: FarmerWithCounts[] = farmers.map(farmer => {
    const animal_count = allAnimals.filter(animal => animal.farmer_id === farmer.id).length;
    const customer_count = allCustomers.filter(customer => customer.farmer_id === farmer.id).length;
    return {
      ...farmer,
      animal_count,
      customer_count,
    };
  });
  
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Farmer Management"
        description="Manage all farmer accounts in the system."
      />
      <FarmerDataTable columns={columns} data={farmerData} />
    </div>
  );
}

