
import { PageHeader } from '@/components/shared/page-header';
import { getPaymentsWithNames, getAnimals, getCustomersOnly, getFarmers } from '@/services/firestore';
import { PaymentsDataTable } from '@/components/admin/payments/payments-data-table';
import { columns } from '@/components/admin/payments/columns';
import { MOCK_ADMIN_USER } from '@/lib/constants';
import type { UserRole } from '@/lib/types';

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id;
  const role = (searchParams?.role as UserRole) || MOCK_ADMIN_USER.role;
  const isSuperAdmin = role === 'super_admin';

  const [paymentData, animals, customers, farmers] = await Promise.all([
    getPaymentsWithNames(farmerId), 
    getAnimals(farmerId),
    getCustomersOnly(farmerId),
    isSuperAdmin ? getFarmers() : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Financial Management"
        description="Track payments, manage expenses, and view financial reports."
      />
      <PaymentsDataTable 
        columns={columns} 
        data={paymentData} 
        animals={animals} 
        customers={customers} 
        role={role}
        farmers={farmers}
        farmerId={farmerId}
      />
    </div>
  );
}
