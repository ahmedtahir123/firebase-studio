
'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { Breed, UserRole } from '@/lib/types';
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
import { deleteBreedAction } from '@/app/actions';
import { AlertDialogTrigger } from '@radix-ui/react-alert-dialog';
import { Badge } from '@/components/ui/badge';

declare module '@tanstack/react-table' {
    interface TableMeta<TData> {
      openEditDialog: (data: TData) => void;
      role?: UserRole;
    }
}

export const columns: ColumnDef<Breed>[] = [
  {
    accessorKey: 'name',
    header: 'Breed Name',
  },
  {
    accessorKey: 'animal_type',
    header: 'Animal Type',
    cell: ({ row }) => <Badge variant="secondary" className="capitalize">{row.original.animal_type}</Badge>
  },
  {
    id: 'actions',
    cell: function Cell({ row, table }) {
      const breed = row.original;
      const { toast } = useToast();
      const router = useRouter();
      const [isDeleting, setIsDeleting] = useState(false);
      const role = table.options.meta?.role;
      const isSuperAdmin = role === 'super_admin';

      const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await deleteBreedAction(breed.id);
            toast({
                title: "Breed Deleted",
                description: `${breed.name} has been removed.`,
            });
            router.refresh();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Deletion Failed",
                description: "Could not delete the breed. Please try again.",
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
                        <DropdownMenuItem onClick={() => table.options.meta?.openEditDialog(breed)}>
                            Edit breed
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
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action will permanently delete the breed <span className="font-semibold">{breed.name}</span>.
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
