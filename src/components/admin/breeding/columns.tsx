'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { BreedingEventWithAnimalNames } from '@/lib/types';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';

export const columns: ColumnDef<BreedingEventWithAnimalNames>[] = [
  {
    accessorKey: 'event_type',
    header: 'Event Type',
    cell: ({ row }) => (
      <Badge variant="secondary" className="capitalize">
        {row.original.event_type.replace('_', ' ')}
      </Badge>
    ),
  },
  {
    accessorKey: 'male_name',
    header: 'Sire (Male)',
  },
  {
    accessorKey: 'female_name',
    header: 'Dam (Female)',
  },
  {
    accessorKey: 'event_date',
    header: 'Event Date',
    cell: ({ row }) => format(new Date(row.original.event_date), 'MMM dd, yyyy'),
  },
  {
    accessorKey: 'expected_due_date',
    header: 'Expected Due Date',
    cell: ({ row }) =>
      row.original.expected_due_date
        ? format(new Date(row.original.expected_due_date), 'MMM dd, yyyy')
        : 'N/A',
  },
  {
    accessorKey: 'notes',
    header: 'Notes',
    cell: ({ row }) => <p className="truncate max-w-xs">{row.original.notes}</p>,
  },
  {
    id: 'actions',
    cell: ({ row, table }) => {
      const event = row.original;
      const { openEditDialog } = (table.options.meta as any) || {};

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
            <DropdownMenuItem onClick={() => openEditDialog(event)}>
              Edit Event
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">
              Delete Event
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
