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
import { MoreHorizontal } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { deleteBreedingEventAction } from '@/app/actions';

// This type is used to add the openEditDialog function to the table meta
declare module '@tanstack/react-table' {
    interface TableMeta<TData> {
      openEditDialog: (data: TData) => void
    }
}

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
    cell: function Cell({ row, table }) {
      const event = row.original;
      const { toast } = useToast();
      const router = useRouter();
      const [isDeleting, setIsDeleting] = useState(false);
      const { openEditDialog } = (table.options.meta as any) || {};

      const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await deleteBreedingEventAction(event.id);
            toast({
                title: "Breeding Event Deleted",
                description: `The event has been removed from the system.`,
            });
            router.refresh();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: "Deletion Failed",
                description: "Could not delete the event. Please try again.",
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
            <DropdownMenuItem onClick={() => openEditDialog(event)}>
              Edit Event
            </DropdownMenuItem>
            <AlertDialogTrigger asChild>
                <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>Delete Event</DropdownMenuItem>
            </AlertDialogTrigger>
          </DropdownMenuContent>
        </DropdownMenu>
        <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this breeding event record.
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
