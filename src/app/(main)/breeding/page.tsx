import { mockAnimals, mockBreedingEvents } from '@/lib/mock-data';
import { PageHeader } from '@/components/shared/page-header';
import { BreedingDataTable } from '@/components/admin/breeding/breeding-data-table';
import { columns } from '@/components/admin/breeding/columns';
import type { BreedingEventWithAnimalNames } from '@/lib/types';

export default function BreedingPage() {
  const breedingData: BreedingEventWithAnimalNames[] = mockBreedingEvents.map(
    (event) => {
      const male = mockAnimals.find((a) => a.id === event.male_animal_id);
      const female = mockAnimals.find((a) => a.id === event.female_animal_id);
      return {
        ...event,
        male_name: male?.name || 'N/A',
        female_name: female?.name || 'N/A',
      };
    }
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Breeding Program"
        description="Manage breeding stock, track events, and monitor offspring."
      />
      <BreedingDataTable columns={columns} data={breedingData} />
    </div>
  );
}
