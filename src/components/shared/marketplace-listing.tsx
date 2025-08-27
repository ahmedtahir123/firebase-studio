import type { Animal } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface MarketplaceListingProps {
  animal: Animal;
}

export function MarketplaceListing({ animal }: MarketplaceListingProps) {
  return (
    <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <CardHeader className="p-0">
        <Image
          src={animal.current_photos[0]}
          alt={animal.name}
          width={400}
          height={300}
          className="w-full h-48 object-cover"
          data-ai-hint={`${animal.type} ${animal.breed}`}
        />
      </CardHeader>
      <CardContent className="p-4 flex-1">
        <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-bold mb-2">{animal.name}</CardTitle>
            <Badge variant="outline" className="capitalize">{animal.type}</Badge>
        </div>
        <p className="text-sm text-muted-foreground capitalize">{animal.breed}</p>
        <p className="text-sm text-muted-foreground mt-1">{animal.age_months} months old &bull; {animal.current_weight} kg</p>
      </CardContent>
      <CardFooter className="p-4 flex justify-between items-center bg-muted/50">
        <p className="text-lg font-semibold text-primary">
          {new Intl.NumberFormat('en-PK', {
            style: 'currency',
            currency: 'PKR',
          }).format(animal.sale_price || 0)}
        </p>
        <Button size="sm">Contact Seller</Button>
      </CardFooter>
    </Card>
  );
}
