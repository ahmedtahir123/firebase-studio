
// This is a new file: src/app/(main)/farmers/page.tsx
import { PageHeader } from '@/components/shared/page-header';
import { getFarmers } from '@/services/firestore';
import { FarmerDataTable } from '@/components/admin/farmers/farmer-data-table';
import { columns } from '@/components/admin/farmers/columns';

export default async function FarmersPage() {
  const farmers = await getFarmers();
  
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Farmer Management"
        description="Manage all farmer accounts in the system."
      />
      <FarmerDataTable columns={columns} data={farmers} />
    </div>
  );
}

