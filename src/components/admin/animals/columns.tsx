'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { Animal } from '@/lib/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

export const columns: ColumnDef<Animal>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => {
      const animal = row.original;
      return (
        <div className="flex items-center gap-3">
          <Image
            src={animal.current_photos[0]}
            alt={animal.name}
            width={48}
            height={36}
            className="rounded-md object-cover"
            data-ai-hint={`${animal.type}`}
          />
          <div className="flex flex-col">
            <span className="font-medium">{animal.name}</span>
            <span className="text-xs text-muted-foreground capitalize">
              {animal.breed}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'type',
    header: 'Type',
    cell: ({ row }) => <span className="capitalize">{row.original.type}</span>,
  },
  {
    accessorKey: 'current_weight',
    header: 'Weight (kg)',
    cell: ({ row }) => `${row.original.current_weight} kg`,
  },
  {
    accessorKey: 'age_months',
    header: 'Age',
    cell: ({ row }) => `${row.original.age_months} months`,
  },
  {
    accessorKey: 'ownership_type',
    header: 'Ownership',
    cell: ({ row }) => {
      const ownership = row.original.ownership_type;
      return (
        <Badge variant="outline" className="capitalize">
          {ownership.replace('_', ' ')}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'health_status',
    header: 'Health',
    cell: ({ row }) => {
        const status = row.original.health_status;
        const colorClass = {
            'excellent': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
            'good': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
            'fair': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
            'needs_attention': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
        }[status]
        return (
          <Badge className={`capitalize border-transparent ${colorClass}`}>
            {status.replace('_', ' ')}
          </Badge>
        );
      },
  },
  {
    accessorKey: 'estimated_value',
    header: 'Value (PKR)',
    cell: ({ row }) =>
      new Intl.NumberFormat('en-PK', {
        style: 'currency',
        currency: 'PKR',
        maximumFractionDigits: 0,
      }).format(row.original.estimated_value),
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const animal = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(animal.id)}
            >
              Copy animal ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>View details</DropdownMenuItem>
            <DropdownMenuItem>Edit animal</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
