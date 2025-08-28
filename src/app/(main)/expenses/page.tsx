import { PageHeader } from '@/components/shared/page-header';
import { getExpenses } from '@/services/firestore';
import { ExpensesDataTable } from '@/components/admin/expenses/expenses-data-table';
import { columns } from '@/components/admin/expenses/columns';
import { MOCK_ADMIN_USER } from '@/lib/constants';

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id;
  const expenses = await getExpenses(farmerId);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Expense Tracking"
        description="Log and categorize all farm-related expenditures."
      />
      <ExpensesDataTable columns={columns} data={expenses} />
    </div>
  );
}
