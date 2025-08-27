'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { BreedingEventWithAnimalNames } from '@/lib/types';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';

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
  },
];
