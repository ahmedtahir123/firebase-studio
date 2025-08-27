import { PageHeader } from '@/components/shared/page-header';
import { getCustomers } from '@/services/firestore';
import { CustomerDataTable } from '@/components/admin/customers/customer-data-table';
import { columns } from '@/components/admin/customers/columns';
import { MOCK_ADMIN_USER } from '@/lib/constants';

export default async function CustomersPage() {
  const customers = await getCustomers();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Customer Management"
        description="View, add, and manage customer accounts."
      />
      <CustomerDataTable columns={columns} data={customers} />
    </div>
  );
}
