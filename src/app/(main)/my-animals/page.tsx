import { MOCK_CUSTOMER_USER } from '@/lib/constants';
import { mockAnimals, mockWeightRecords } from '@/lib/mock-data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Activity, CreditCard, Droplets } from 'lucide-react';
import { CustomerAnimalCard } from '@/components/customer/customer-animal-card';
import { PageHeader } from '@/components/shared/page-header';

export default function CustomerAnimalsPage() {
  const customerAnimals = mockAnimals.filter(
    (animal) => animal.customer_name === MOCK_CUSTOMER_USER.full_name
  );
  
  const totalAnimals = customerAnimals.length;
  const totalValue = customerAnimals.reduce((sum, a) => sum + a.estimated_value, 0);
  const totalMonthlyCost = customerAnimals.reduce((sum, a) => sum + (a.monthly_cost || 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My Animals"
        description={`Welcome, ${MOCK_CUSTOMER_USER.full_name}! Track the progress of your animals.`}
      />
       <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Your Animals</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAnimals}</div>
            <p className="text-xs text-muted-foreground">
              Animals under our care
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
              }).format(totalValue)}
            </div>
            <p className="text-xs text-muted-foreground">
              Current market value
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
            {new Intl.NumberFormat('en-PK', {
                style: 'currency',
                currency: 'PKR',
              }).format(totalMonthlyCost)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total rearing charges
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {customerAnimals.map((animal) => {
            const weightRecords = mockWeightRecords.filter(wr => wr.animal_id === animal.id);
            return (
                <CustomerAnimalCard key={animal.id} animal={animal} weightRecords={weightRecords} />
            )
        })}
      </div>
    </div>
  );
}
