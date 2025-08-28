
'use client';

import type { ColumnDef } from '@tanstack/react-table';
import type { Animal, AnimalWithOwner, UserRole } from '@/lib/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { deleteAnimalAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

// This type is used to add the openEditDialog function to the table meta
declare module '@tanstack/react-table' {
    interface TableMeta<TData> {
      openEditDialog: (data: TData) => void;
      openViewDialog: (data: TData) => void;
      role?: UserRole;
    }
  }

export const columns: ColumnDef<AnimalWithOwner>[] = [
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
    filterFn: (row, id, value) => {
        const name = row.getValue('name') as string;
        const breed = row.original.breed;
        const searchTerm = value.toLowerCase();
        return name.toLowerCase().includes(searchTerm) || breed.toLowerCase().includes(searchTerm);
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
    accessorKey: 'owner_name',
    header: 'Owner',
    cell: ({ row }) => {
      const ownerName = row.original.owner_name;
      const ownerType = row.original.owner_type;
      return (
        <Badge variant={ownerType === 'farmer' ? 'secondary' : 'outline'} className="capitalize">
          {ownerName}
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
    accessorKey: 'farmer_id',
    header: 'Farmer ID',
    cell: ({ row }) => row.original.farmer_id,
    enableHiding: true, // Hide this column from the UI
  },
  {
    id: 'actions',
    cell: function Cell({ row, table }) {
      const animal = row.original;
      const { toast } = useToast();
      const router = useRouter();
      const [isDeleting, setIsDeleting] = useState(false);
      const role = table.options.meta?.role;
      const isSuperAdmin = role === 'super_admin';


      const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await deleteAnimalAction(animal.id);
            toast({
                title: "Animal Deleted",
                description: `${animal.name} has been removed from the system.`,
            });
            router.refresh();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Deletion Failed",
                description: "Could not delete the animal. Please try again.",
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
                <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(animal.id)}
                >
                Copy animal ID
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => table.options.meta?.openViewDialog(animal)}>View details</DropdownMenuItem>
                {!isSuperAdmin && (
                    <>
                    <DropdownMenuItem onClick={() => table.options.meta?.openEditDialog(animal as Animal)}>
                        Edit animal
                    </DropdownMenuItem>
                    <AlertDialogTrigger asChild>
                        <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>Delete</DropdownMenuItem>
                    </AlertDialogTrigger>
                    </>
                )}
            </DropdownMenuContent>
            </DropdownMenu>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the animal
                        record for <span className="font-semibold">{animal.name}</span>.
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
