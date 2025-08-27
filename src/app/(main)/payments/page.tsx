
import { PageHeader } from '@/components/shared/page-header';
import { getPaymentsWithNames, getAnimals, getCustomers } from '@/services/firestore';
import { PaymentsDataTable } from '@/components/admin/payments/payments-data-table';
import { columns } from '@/components/admin/payments/columns';
import type { PaymentWithNames } from '@/lib/types';

export default async function PaymentsPage() {
  const [paymentData, animals, customers] = await Promise.all([
    getPaymentsWithNames(), 
    getAnimals(),
    getCustomers(),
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
