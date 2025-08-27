import { PageHeader } from '@/components/shared/page-header';
import { getPayments, getAnimals } from '@/services/firestore';
import { PaymentsDataTable } from '@/components/admin/payments/payments-data-table';
import { columns } from '@/components/admin/payments/columns';
import type { PaymentWithAnimalName } from '@/lib/types';

export default async function PaymentsPage() {
  const [payments, animals] = await Promise.all([getPayments(), getAnimals()]);

  const animalMap = new Map(animals.map((a) => [a.id, a.name]));

  const paymentData: PaymentWithAnimalName[] = payments.map((p) => ({
    ...p,
    animal_name: animalMap.get(p.animal_id) || 'N/A',
  }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Financial Management"
        description="Track payments, manage expenses, and view financial reports."
      />
      <PaymentsDataTable columns={columns} data={paymentData} animals={animals} />
    </div>
  );
}
