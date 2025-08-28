
import {
  getAnimals,
  getPayments,
  getCustomersOnly,
  getPaymentsWithNames,
} from '@/services/firestore';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Activity,
  List,
  CreditCard,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PageHeader } from '@/components/shared/page-header';
import type { PaymentWithNames } from '@/lib/types';
import { MOCK_ADMIN_USER } from '@/lib/constants';


export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const farmerId = (searchParams?.farmerId as string) || MOCK_ADMIN_USER.id;

  const [animals, payments, customers, paymentsWithNames] = await Promise.all([
    getAnimals(farmerId), 
    getPayments(farmerId),
    getCustomersOnly(farmerId),
    getPaymentsWithNames(farmerId),
  ]);

  const totalAnimals = animals.length;
  const animalsForSale = animals.filter((a) => a.for_sale).length;
  const totalValue = animals.reduce((sum, a) => sum + a.estimated_value, 0);

  const pendingPayments: PaymentWithNames[] = paymentsWithNames
    .filter((p) => p.payment_status === 'pending' || p.payment_status === 'overdue')
    
  const recentAnimals = [...animals].sort((a,b) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime());


  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="An overview of your farm operations."
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Animals</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAnimals}</div>
            <p className="text-xs text-muted-foreground">
              All livestock currently on farm
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Animals for Sale
            </CardTitle>
            <List className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{animalsForSale}</div>
            <p className="text-xs text-muted-foreground">
              Listed on the marketplace
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Estimated Value
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat('en-PK', {
                style: 'currency',
                currency: 'PKR',
                notation: 'compact',
              }).format(totalValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all farm-owned animals
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer Base</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customers.length}</div>
            <p className="text-xs text-muted-foreground">
              Your active customers
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Animal Additions</CardTitle>
            <CardDescription>
              The latest additions to your livestock.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Animal</TableHead>
                  <TableHead className="hidden sm:table-cell">Type</TableHead>
                  <TableHead className="hidden md:table-cell">Age</TableHead>
                  <TableHead className="text-right">Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentAnimals.slice(0, 4).map((animal) => (
                  <TableRow key={animal.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Image
                          src={animal.current_photos[0]}
                          alt={animal.name}
                          width={40}
                          height={30}
                          className="rounded-md object-cover"
                          data-ai-hint={`${animal.type}`}
                        />
                        <div className="font-medium">{animal.name}</div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell capitalize">
                      {animal.breed}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {animal.age_months}m
                    </TableCell>
                    <TableCell className="text-right">
                      {new Intl.NumberFormat('en-PK', {
                        style: 'currency',
                        currency: 'PKR',
                      }).format(animal.estimated_value)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Payment Alerts</CardTitle>
            <CardDescription>
              Pending and overdue payments from customers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {pendingPayments.length > 0 ? (
              <div className="space-y-4">
                {pendingPayments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium">{payment.customer_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {payment.animal_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {new Intl.NumberFormat('en-PK', {
                          style: 'currency',
                          currency: 'PKR',
                        }).format(payment.amount)}
                      </p>
                      <Badge
                        variant={
                          payment.payment_status === 'overdue'
                            ? 'destructive'
                            : 'secondary'
                        }
                        className="capitalize"
                      >
                        {payment.payment_status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <p className="text-muted-foreground">
                  No pending or overdue payments.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
