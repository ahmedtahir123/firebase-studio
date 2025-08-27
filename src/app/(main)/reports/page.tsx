import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { mockAnimals, mockExpenses, mockPayments } from '@/lib/mock-data';
import { Activity, DollarSign, TrendingUp, Users } from 'lucide-react';

export default function ReportsPage() {
  const totalAnimals = mockAnimals.length;
  const totalValue = mockAnimals.reduce((sum, a) => sum + a.estimated_value, 0);
  const totalExpenses = mockExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalRevenue = mockPayments.filter(p => p.payment_status === 'paid').reduce((sum, p) => sum + p.amount, 0);
  const netIncome = totalRevenue - totalExpenses;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Farm Reports"
        description="Analytics and insights on various aspects of your farm."
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Livestock Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', notation: 'compact' }).format(totalValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across {totalAnimals} animals
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
            {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', notation: 'compact' }).format(totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              From all paid invoices
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
            {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', notation: 'compact' }).format(totalExpenses)}
            </div>
            <p className="text-xs text-muted-foreground">
              Sum of all recorded expenses
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Income</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', notation: 'compact' }).format(netIncome)}
            </div>
            <p className="text-xs text-muted-foreground">
              Revenue minus expenses
            </p>
          </CardContent>
        </Card>
      </div>
       <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm mt-6">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Detailed Reporting Coming Soon
          </h3>
          <p className="text-sm text-muted-foreground">
            Check back later for advanced visual reports and analytics.
          </p>
        </div>
      </div>
    </div>
  );
}
