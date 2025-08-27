import { PageHeader } from '@/components/shared/page-header';
import { mockExpenses } from '@/lib/mock-data';
import { ExpensesDataTable } from '@/components/admin/expenses/expenses-data-table';
import { columns } from '@/components/admin/expenses/columns';

export default function ExpensesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Expense Tracking"
        description="Log and categorize all farm-related expenditures."
      />
      <ExpensesDataTable columns={columns} data={mockExpenses} />
    </div>
  );
}
