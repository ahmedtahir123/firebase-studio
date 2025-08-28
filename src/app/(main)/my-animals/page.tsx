
import { MOCK_CUSTOMER_USER } from '@/lib/constants';
import { getAnimalsByOwner, getWeightRecordsForAnimals, getCustomerByEmail } from '@/services/firestore';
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
import type { WeightRecord } from '@/lib/types';

async function getWeightRecordsForAnimals(animalIds: string[]): Promise<Map<string, WeightRecord[]>> {
    const recordsMap = new Map<string, WeightRecord[]>();
    // In a real app with many animals, you'd want to optimize this,
    // possibly with a single query if your data model supports it.
    for (const animalId of animalIds) {
        const records = await getWeightRecords(animalId);
        recordsMap.set(animalId, records);
    }
    return recordsMap;
}

export default async function CustomerAnimalsPage() {
  // In a real app, you would get the logged-in user's ID from the session.
  // For this demo, we'll look up the mock customer by email to get their ID.
  const customer = await getCustomerByEmail(MOCK_CUSTOMER_USER.email);

  if (!customer) {
    return (
      <div className="flex flex-col gap-6">
         <PageHeader
            title="My Animals"
            description="Could not find your records. Please contact support."
         />
      </div>
    )
  }

  const customerAnimals = await getAnimalsByOwner(customer.id);
  const animalIds = customerAnimals.map(a => a.id);
  const allWeightRecords = await getWeightRecordsForAnimals(animalIds);
  
  const totalAnimals = customerAnimals.length;
  const totalValue = customerAnimals.reduce((sum, a) => sum + a.estimated_value, 0);
  const totalMonthlyCost = customerAnimals.reduce((sum, a) => sum + (a.monthly_cost || 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My Animals"
        description={`Welcome, ${customer.full_name}! Track the progress of your animals.`}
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
            const weightRecords = allWeightRecords.get(animal.id) || [];
            return (
                <CustomerAnimalCard key={animal.id} animal={animal} weightRecords={weightRecords} />
            )
        })}
      </div>
    </div>
  );
}
