import { AnimalDataTable } from '@/components/admin/animals/animal-data-table';
import { columns } from '@/components/admin/animals/columns';
import { PageHeader } from '@/components/shared/page-header';
import { getAnimals } from '@/services/firestore';
import { MOCK_ADMIN_USER } from '@/lib/constants';

export default async function AnimalsPage() {
  // In a real app, you would filter animals based on the logged-in user's farm or ID.
  // For now, we assume all animals belong to the mock admin user.
  const animals = await getAnimals();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My Animals"
        description="Comprehensive management of all your livestock."
      />
      <AnimalDataTable columns={columns} data={animals} />
    </div>
  );
}
