
import { PageHeader } from '@/components/shared/page-header';
import { getBreeds } from '@/services/firestore';
import { BreedDataTable } from '@/components/admin/breeds/breed-data-table';
import { columns } from '@/components/admin/breeds/columns';
import { MOCK_ADMIN_USER } from '@/lib/constants';
import type { UserRole } from '@/lib/types';

export default async function BreedsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  // In a real app, this would come from the logged in user's session
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id;
  const role = (searchParams?.role as UserRole) || MOCK_ADMIN_USER.role;
  
  const breeds = await getBreeds(farmerId);
  
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Breed Management"
        description="Manage the livestock breeds for your farm."
      />
      <BreedDataTable columns={columns} data={breeds} farmerId={farmerId} role={role} />
    </div>
  );
}
