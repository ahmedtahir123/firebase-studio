
'use client';

import type { AnimalForSale } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Phone, MapPin } from 'lucide-react';

interface MarketplaceListingProps {
  animal: AnimalForSale;
}

export function MarketplaceListing({ animal }: MarketplaceListingProps) {
  const { toast } = useToast();

  const handleContact = () => {
    navigator.clipboard.writeText(animal.seller_phone);
    toast({
      title: 'Phone Number Copied!',
      description: `The seller's phone number (${animal.seller_phone}) has been copied to your clipboard.`,
    });
  };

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
          <CardTitle className="text-lg font-bold mb-1">{animal.name}</CardTitle>
          <Badge variant="outline" className="capitalize">
            {animal.type}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground capitalize">{animal.breed}</p>
        <p className="text-sm text-muted-foreground mt-2">
          {animal.age_months} months old &bull; {animal.current_weight} kg
        </p>

        <div className="mt-4 border-t pt-4 space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">Seller:</span>
            <span>{animal.seller_name}</span>
          </div>
          <div className="flex items-center gap-2">
             <span className="font-semibold text-foreground">Location:</span>
            <span>{animal.farm_location}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 flex justify-between items-center bg-muted/50">
        <p className="text-lg font-semibold text-primary">
          {new Intl.NumberFormat('en-PK', {
            style: 'currency',
            currency: 'PKR',
          }).format(animal.sale_price || 0)}
        </p>
        <Button size="sm" onClick={handleContact}>
          <Phone className="mr-2 h-4 w-4" />
          Contact Seller
        </Button>
      </CardFooter>
    </Card>
  );
}
