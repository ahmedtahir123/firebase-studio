
'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { Customer, CustomerWithFarmer, UserRole } from '@/lib/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { deleteCustomerAction } from '@/app/actions';
import { AlertDialogTrigger } from '@radix-ui/react-alert-dialog';
import { Badge } from '@/components/ui/badge';

// This type is used to add the openEditDialog function to the table meta
declare module '@tanstack/react-table' {
    interface TableMeta<TData> {
      openEditDialog: (data: TData) => void;
      role?: UserRole;
    }
  }

export const columns: ColumnDef<CustomerWithFarmer>[] = [
  {
    accessorKey: 'full_name',
    header: 'Full Name',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'phone_number',
    header: 'Phone Number',
  },
  {
    accessorKey: 'farmer_name',
    header: 'Farmer',
    cell: ({ row }) => <Badge variant="outline">{row.original.farmer_name}</Badge>
  },
  {
    accessorKey: 'farmer_id',
    header: 'Farmer ID',
    enableHiding: true, // Hide this column from the UI
  },
  {
    id: 'actions',
    cell: function Cell({ row, table }) {
      const customer = row.original;
      const { toast } = useToast();
      const router = useRouter();
      const [isDeleting, setIsDeleting] = useState(false);
      const role = table.options.meta?.role;
      const isSuperAdmin = role === 'super_admin';

      const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await deleteCustomerAction(customer.id);
            toast({
                title: "User Deleted",
                description: `${customer.full_name} has been removed from the system.`,
            });
            router.refresh();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Deletion Failed",
                description: "Could not delete the user. Please try again.",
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
                {!isSuperAdmin && (
                    <>
                        <DropdownMenuItem onClick={() => table.options.meta?.openEditDialog(customer)}>
                            Edit user
                        </DropdownMenuItem>
                        <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>Delete</DropdownMenuItem>
                        </AlertDialogTrigger>
                    </>
                )}
                 {isSuperAdmin && (
                    <DropdownMenuItem disabled>No actions available</DropdownMenuItem>
                )}
            </DropdownMenuContent>
            </DropdownMenu>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the user
                        record for <span className="font-semibold">{customer.full_name}</span>.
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
