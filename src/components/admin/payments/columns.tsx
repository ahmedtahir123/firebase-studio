'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { PaymentWithAnimalName, PaymentStatus } from '@/lib/types';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = ['paid', 'pending', 'overdue'];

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
  {
    id: 'actions',
    cell: function Actions({ row, table }) {
      const payment = row.original;
      const { toast } = useToast();

      const { openEditDialog } = (table.options.meta as any) || {};

      const handleChangeStatus = (status: PaymentStatus) => {
        console.log(`Updating status for ${payment.id} to ${status}`);
        toast({
          title: 'Status Updated',
          description: `Payment status changed to ${status}.`,
        });
      };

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
            <DropdownMenuItem onClick={() => openEditDialog(payment)}>
              Edit Payment
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Change Status</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {PAYMENT_STATUS_OPTIONS.map((status) => (
                  <DropdownMenuItem
                    key={status}
                    onClick={() => handleChangeStatus(status)}
                    disabled={status === payment.payment_status}
                    className="capitalize"
                  >
                    {status}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              Delete Payment
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
