'use client';

import type { Animal, WeightRecord } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { AnimalProgressModal } from './animal-progress-modal';
import { useState } from 'react';

interface CustomerAnimalCardProps {
  animal: Animal;
  weightRecords: WeightRecord[];
}

export function CustomerAnimalCard({ animal, weightRecords }: CustomerAnimalCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
        <CardHeader className="p-0 relative">
          <Image
            src={animal.current_photos[0]}
            alt={animal.name}
            width={400}
            height={300}
            className="w-full h-48 object-cover"
            data-ai-hint={`${animal.type} ${animal.breed}`}
          />
           <Badge className="absolute top-2 right-2 capitalize" variant={animal.health_status === 'excellent' || animal.health_status === 'good' ? 'default' : 'destructive'}>{animal.health_status.replace('_', ' ')}</Badge>
        </CardHeader>
        <CardContent className="p-4 flex-1">
          <CardTitle className="text-xl font-bold mb-2">{animal.name}</CardTitle>
          <p className="text-sm text-muted-foreground capitalize">{animal.breed}</p>
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-semibold">{animal.current_weight} kg</p>
              <p className="text-xs text-muted-foreground">Current Weight</p>
            </div>
            <div>
              <p className="font-semibold">{animal.age_months} months</p>
              <p className="text-xs text-muted-foreground">Age</p>
            </div>
            <div>
              <p className="font-semibold text-primary">{new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR' }).format(animal.estimated_value)}</p>
              <p className="text-xs text-muted-foreground">Est. Value</p>
            </div>
            <div>
              <p className="font-semibold">{new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR' }).format(animal.monthly_cost || 0)}</p>
              <p className="text-xs text-muted-foreground">Monthly Cost</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="p-4">
          <Button className="w-full" onClick={() => setIsModalOpen(true)}>View Progress</Button>
        </CardFooter>
      </Card>
      <AnimalProgressModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        animal={animal}
        weightRecords={weightRecords}
      />
    </>
  );
}
