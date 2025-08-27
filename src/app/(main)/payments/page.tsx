import { PageHeader } from '@/components/shared/page-header';
import { mockPayments, mockAnimals } from '@/lib/mock-data';
import { PaymentsDataTable } from '@/components/admin/payments/payments-data-table';
import { columns } from '@/components/admin/payments/columns';
import type { PaymentWithAnimalName } from '@/lib/types';

export default function PaymentsPage() {
  const paymentData: PaymentWithAnimalName[] = mockPayments.map((p) => ({
    ...p,
    animal_name: mockAnimals.find((a) => a.id === p.animal_id)?.name || 'N/A',
  }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Financial Management"
        description="Track payments, manage expenses, and view financial reports."
      />
      <PaymentsDataTable columns={columns} data={paymentData} />
    </div>
  );
}
