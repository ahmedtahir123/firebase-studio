import { mockAnimals } from '@/lib/mock-data';
import { MarketplaceListing } from '@/components/shared/marketplace-listing';
import { PageHeader } from '@/components/shared/page-header';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ANIMAL_TYPES } from '@/lib/constants';

export default function MarketplacePage() {
  const animalsForSale = mockAnimals.filter((animal) => animal.for_sale);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Marketplace"
        description="Browse animals available for sale."
      >
        <div className="flex items-center gap-4">
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {ANIMAL_TYPES.map((type) => (
                <SelectItem key={type} value={type} className="capitalize">
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
              <SelectItem value="price_desc">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </PageHeader>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {animalsForSale.map((animal) => (
          <MarketplaceListing key={animal.id} animal={animal} />
        ))}
      </div>
    </div>
  );
}
