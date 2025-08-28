
// This is a new file: src/app/(main)/breeds/page.tsx
import { PageHeader } from '@/components/shared/page-header';
import { getBreeds } from '@/services/firestore';
import { BreedDataTable } from '@/components/admin/breeds/breed-data-table';
import { columns } from '@/components/admin/breeds/columns';
import { MOCK_ADMIN_USER } from '@/lib/constants';

export default async function BreedsPage() {
  // In a real app, farmerId would come from the logged-in user's session
  const farmerId = MOCK_ADMIN_USER.id;
  const breeds = await getBreeds(farmerId);
  
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Breed Management"
        description="Manage the livestock breeds for your farm."
      />
      <BreedDataTable columns={columns} data={breeds} farmerId={farmerId} />
    </div>
  );
}
