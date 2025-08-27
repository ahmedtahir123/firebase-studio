import { AnimalDataTable } from '@/components/admin/animals/animal-data-table';
import { columns } from '@/components/admin/animals/columns';
import { PageHeader } from '@/components/shared/page-header';
import { getAnimals } from '@/services/firestore';

export default async function AnimalsPage() {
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
