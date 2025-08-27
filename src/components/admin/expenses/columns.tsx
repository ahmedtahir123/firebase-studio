'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { Expense } from '@/lib/types';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';

export const columns: ColumnDef<Expense>[] = [
  {
    accessorKey: 'expense_date',
    header: 'Date',
    cell: ({ row }) =>
      format(new Date(row.original.expense_date), 'MMM dd, yyyy'),
  },
  {
    accessorKey: 'category',
    header: 'Category',
    cell: ({ row }) => (
      <Badge variant="outline" className="capitalize">
        {row.original.category.replace('_', ' ')}
      </Badge>
    ),
  },
  {
    accessorKey: 'description',
    header: 'Description',
  },
  {
    accessorKey: 'amount',
    header: 'Amount (PKR)',
    cell: ({ row }) =>
      new Intl.NumberFormat('en-PK', {
        style: 'currency',
        currency: 'PKR',
      }).format(row.original.amount),
  },
];
