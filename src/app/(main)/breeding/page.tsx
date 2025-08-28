import { PageHeader } from '@/components/shared/page-header';
import { BreedingDataTable } from '@/components/admin/breeding/breeding-data-table';
import { columns } from '@/components/admin/breeding/columns';
import type { BreedingEventWithAnimalNames } from '@/lib/types';
import { getBreedingEvents, getAnimals } from '@/services/firestore';
import { MOCK_ADMIN_USER } from '@/lib/constants';

export default async function BreedingPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
    const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id;

    const [breedingEvents, animals] = await Promise.all([
        getBreedingEvents(farmerId),
        getAnimals(farmerId),
    ]);

    const animalMap = new Map(animals.map((a) => [a.id, a.name]));

    const breedingData: BreedingEventWithAnimalNames[] = breedingEvents.map(
        (event) => ({
        ...event,
        male_name: animalMap.get(event.male_animal_id) || 'N/A',
        female_name: animalMap.get(event.female_animal_id) || 'N/A',
        })
    );
    
    const breedingStock = animals.filter(a => a.is_breeding_stock);

    return (
        <div className="flex flex-col gap-6">
        <PageHeader
            title="Breeding Program"
            description="Manage breeding stock, track events, and monitor offspring."
        />
        <BreedingDataTable columns={columns} data={breedingData} animals={breedingStock} />
        </div>
    );
}
