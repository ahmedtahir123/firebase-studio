'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { PaymentWithAnimalName } from '@/lib/types';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';

export const columns: ColumnDef<PaymentWithAnimalName>[] = [
  {
    accessorKey: 'customer_name',
    header: 'Customer',
  },
  {
    accessorKey: 'animal_name',
    header: 'Animal',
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
  {
    accessorKey: 'payment_type',
    header: 'Type',
    cell: ({ row }) => (
      <span className="capitalize">
        {row.original.payment_type.replace('_', ' ')}
      </span>
    ),
  },
  {
    accessorKey: 'due_date',
    header: 'Due Date',
    cell: ({ row }) => format(new Date(row.original.due_date), 'MMM dd, yyyy'),
  },
  {
    accessorKey: 'payment_status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.payment_status;
      const variant = {
        paid: 'default',
        pending: 'secondary',
        overdue: 'destructive',
      }[status] as 'default' | 'secondary' | 'destructive';
      return (
        <Badge variant={variant} className="capitalize">
          {status}
        </Badge>
      );
    },
  },
];
