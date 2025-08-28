
import { PageHeader } from '@/components/shared/page-header';
import { getCustomersOnly, getFarmers } from '@/services/firestore';
import { CustomerDataTable } from '@/components/admin/customers/customer-data-table';
import { columns } from '@/components/admin/customers/columns';
import { MOCK_ADMIN_USER } from '@/lib/constants';
import type { UserRole } from '@/lib/types';

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  // In a real app, this would come from the logged in user's session
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id; 
  const role = (searchParams?.role as UserRole) || MOCK_ADMIN_USER.role;
  const isSuperAdmin = role === 'super_admin';
  
  const [customers, farmers] = await Promise.all([
    getCustomersOnly(farmerId),
    isSuperAdmin ? getFarmers() : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Customer Management"
        description="View, add, and manage customer accounts."
      />
      <CustomerDataTable 
        columns={columns} 
        data={customers} 
        farmerId={farmerId} 
        role={role} 
        farmers={farmers}
      />
    </div>
  );
}
