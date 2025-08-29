
'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { PaymentWithNames, PaymentStatus, UserRole } from '@/lib/types';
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
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { updatePaymentAction, deletePaymentAction } from '@/app/actions';


// This type is used to add the openEditDialog function to the table meta
declare module '@tanstack/react-table' {
    interface TableMeta<TData> {
      openEditDialog: (data: TData) => void
      role?: UserRole;
    }
  }


const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = ['pending', 'paid', 'overdue'];

export const columns: ColumnDef<PaymentWithNames>[] = [
    {
        accessorKey: 'farmer_name',
        header: 'Farmer',
        cell: ({ row }) => row.original.farmer_name || 'N/A',
      },
  {
    accessorKey: 'customer_name',
    header: 'Customer',
    cell: ({ row }) => row.original.customer_name || 'N/A',
  },
  {
    accessorKey: 'animal_name',
    header: 'Animal',
    cell: ({ row }) => row.original.animal_name || 'N/A',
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
      const router = useRouter();
      const [isDeleting, setIsDeleting] = useState(false);
      const [isChangingStatus, setIsChangingStatus] = useState(false);
      const role = table.options.meta?.role;

      const { openEditDialog } = (table.options.meta as any) || {};

      const handleChangeStatus = async (status: PaymentStatus) => {
        setIsChangingStatus(true);
        try {
          await updatePaymentAction(payment.id, { 
            payment_status: status,
            paid_date: status === 'paid' ? new Date().toISOString() : undefined,
          });
          toast({
            title: 'Status Updated',
            description: `Payment status changed to ${status}.`,
          });
          router.refresh();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Status Update Failed",
                description: "Could not update the payment status. Please try again.",
            });
        } finally {
            setIsChangingStatus(false);
        }
      };

      const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await deletePaymentAction(payment.id);
            toast({
                title: "Payment Deleted",
                description: `The payment record has been removed.`,
            });
            router.refresh();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Deletion Failed",
                description: "Could not delete the payment. Please try again.",
            });
        } finally {
            setIsDeleting(false);
        }
      }

      return (
        <AlertDialog>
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
                <DropdownMenuSubTrigger disabled={isChangingStatus}>Change Status</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                    {PAYMENT_STATUS_OPTIONS.map((status) => (
                    <DropdownMenuItem
                        key={status}
                        onClick={() => handleChangeStatus(status)}
                        disabled={status === payment.payment_status || isChangingStatus}
                        className="capitalize"
                    >
                        {status}
                    </DropdownMenuItem>
                    ))}
                </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSeparator />
                <AlertDialogTrigger asChild>
                    <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>Delete Payment</DropdownMenuItem>
                </AlertDialogTrigger>
            </DropdownMenuContent>
            </DropdownMenu>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete this payment record.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
                        {isDeleting ? 'Deleting...' : 'Continue'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      );
    },
  },
];
