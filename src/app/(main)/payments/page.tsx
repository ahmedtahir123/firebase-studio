
import { PageHeader } from '@/components/shared/page-header';
import { getPaymentsWithNames, getAnimals, getCustomersOnly } from '@/services/firestore';
import { PaymentsDataTable } from '@/components/admin/payments/payments-data-table';
import { columns } from '@/components/admin/payments/columns';
import { MOCK_ADMIN_USER } from '@/lib/constants';

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id;

  const [paymentData, animals, customers] = await Promise.all([
    getPaymentsWithNames(farmerId), 
    getAnimals(farmerId),
    getCustomersOnly(farmerId),
]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Financial Management"
        description="Track payments, manage expenses, and view financial reports."
      />
      <PaymentsDataTable columns={columns} data={paymentData} animals={animals} customers={customers} />
    </div>
  );
}
