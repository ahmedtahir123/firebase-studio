import { PageHeader } from '@/components/shared/page-header';
import { getExpenses } from '@/services/firestore';
import { ExpensesDataTable } from '@/components/admin/expenses/expenses-data-table';
import { columns } from '@/components/admin/expenses/columns';

export default async function ExpensesPage() {
  const expenses = await getExpenses();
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
