import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getAnimals, getExpenses, getPayments } from '@/services/firestore';
import { Activity, DollarSign, TrendingUp, Users } from 'lucide-react';
import { AnimalTypeDistributionChart } from '@/components/charts/animal-type-distribution-chart';
import { FinancialSummaryChart } from '@/components/charts/financial-summary-chart';
import { LivestockValueChart } from '@/components/charts/livestock-value-chart';
import { ANIMAL_TYPES, MOCK_ADMIN_USER } from '@/lib/constants';
import type { Animal, AnimalType } from '@/lib/types';
import { subMonths, format, parseISO, startOfMonth } from 'date-fns';

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id;
  
  const [animals, expenses, payments] = await Promise.all([
    getAnimals(farmerId),
    getExpenses(farmerId),
    getPayments(farmerId),
  ]);

  const totalAnimals = animals.length;
  const totalValue = animals.reduce((sum, a) => sum + a.estimated_value, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalRevenue = payments.filter(p => p.payment_status === 'paid').reduce((sum, p) => sum + p.amount, 0);
  const netIncome = totalRevenue - totalExpenses;

  // Data for AnimalTypeDistributionChart
  const animalTypeData = ANIMAL_TYPES.map(type => ({
    type,
    count: animals.filter(animal => animal.type === type).length,
  })).filter(item => item.count > 0);

  // Data for FinancialSummaryChart
  const financialMonths = Array.from({ length: 6 }, (_, i) => subMonths(new Date(), i))
    .map(date => format(startOfMonth(date), 'yyyy-MM'))
    .reverse();

  const financialData = financialMonths.map(month => {
    const revenue = payments
      .filter(p => p.paid_date && format(parseISO(p.paid_date), 'yyyy-MM') === month)
      .reduce((sum, p) => sum + p.amount, 0);
    const expensesData = expenses
      .filter(e => format(parseISO(e.expense_date), 'yyyy-MM') === month)
      .reduce((sum, e) => sum + e.amount, 0);
    return {
      month: format(parseISO(`${month}-01`), 'MMM yy'),
      revenue,
      expenses: expensesData,
    };
  });
  
  // Data for LivestockValueChart
  const livestockValueData = ANIMAL_TYPES.map(type => ({
    type,
    value: animals
      .filter(animal => animal.type === type)
      .reduce((sum, animal) => sum + animal.estimated_value, 0),
  })).filter(item => item.value > 0);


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

       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-1">
              <CardHeader>
                  <CardTitle>Animal Type Distribution</CardTitle>
                  <CardDescription>Breakdown of livestock by type.</CardDescription>
              </CardHeader>
              <CardContent>
                  <AnimalTypeDistributionChart data={animalTypeData} />
              </CardContent>
          </Card>
           <Card className="lg:col-span-2">
              <CardHeader>
                  <CardTitle>Last 6 Months Financials</CardTitle>
                  <CardDescription>Revenue vs. Expenses overview.</CardDescription>
              </CardHeader>
              <CardContent>
                  <FinancialSummaryChart data={financialData} />
              </CardContent>
          </Card>
       </div>
       <Card>
          <CardHeader>
              <CardTitle>Livestock Value by Type</CardTitle>
              <CardDescription>Total estimated value for each animal category.</CardDescription>
          </CardHeader>
          <CardContent>
              <LivestockValueChart data={livestockValueData} />
          </CardContent>
        </Card>
    </div>
  );
}
