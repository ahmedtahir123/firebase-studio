'use client';

import * as React from 'react';
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  getFilteredRowModel,
  type ColumnFiltersState,
} from '@tanstack/react-table';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusCircle } from 'lucide-react';
import { AnimalFormDialog } from './animal-form-dialog';
import type { Animal, Breed, Customer, Location, UserRole, WeightRecord } from '@/lib/types';
import { AnimalProgressModal } from '@/components/customer/animal-progress-modal';
import { getWeightRecords } from '@/services/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  owners: Customer[];
  breeds: Breed[];
  locations: Location[];
  farmerId: string;
  role: UserRole;
  farmers: Customer[];
}

export function AnimalDataTable<TData extends Animal, TValue>({
  columns,
  data,
  owners,
  breeds,
  locations,
  farmerId,
  role,
  farmers,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = React.useState(false);
  const [selectedAnimal, setSelectedAnimal] = React.useState<Animal | undefined>(undefined);
  const [weightRecords, setWeightRecords] = React.useState<WeightRecord[]>([]);
  const isSuperAdmin = role === 'super_admin';

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
    meta: {
        openEditDialog: (animal: Animal) => {
            setSelectedAnimal(animal);
            setIsFormOpen(true);
        },
        openViewDialog: async (animal: Animal) => {
            const records = await getWeightRecords(animal.id);
            setWeightRecords(records);
            setSelectedAnimal(animal);
            setIsViewModalOpen(true);
        },
        role,
    }
  });
  
  const handleFormOpenChange = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) {
      setSelectedAnimal(undefined);
    }
  };

  const handleViewModalOpenChange = (open: boolean) => {
    setIsViewModalOpen(open);
    if (!open) {
      setSelectedAnimal(undefined);
      setWeightRecords([]);
    }
  }

  // Ensure owners list is unique
  const uniqueOwners = Array.from(new Map(owners.map(item => [item.id, item])).values());


  return (
    <div>
      <div className="flex items-center justify-between py-4 gap-4">
        <div className="flex items-center gap-2 flex-1">
            <Input
            placeholder="Filter by name or breed..."
            value={(table.getColumn('name')?.getFilterValue() as string) ?? ''}
            onChange={(event) =>
                table.getColumn('name')?.setFilterValue(event.target.value)
            }
            className="max-w-xs"
            />
             {isSuperAdmin && farmers.length > 0 && (
                <Select
                    value={(table.getColumn('farmer_id')?.getFilterValue() as string) ?? 'all'}
                    onValueChange={(value) => {
                        const filterValue = value === 'all' ? null : value;
                        table.getColumn('farmer_id')?.setFilterValue(filterValue);
                    }}
                >
                    <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Filter by Farmer" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Farmers</SelectItem>
                        {farmers.map((farmer) => (
                            <SelectItem key={farmer.id} value={farmer.id}>
                                {farmer.farm_name || farmer.full_name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
        </div>
        {!isSuperAdmin && (
            <Button onClick={() => setIsFormOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Animal
            </Button>
        )}
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>
      <AnimalFormDialog open={isFormOpen} onOpenChange={handleFormOpenChange} animal={selectedAnimal} owners={uniqueOwners} breeds={breeds} locations={locations} farmerId={farmerId} />
      {selectedAnimal && (
        <AnimalProgressModal 
            isOpen={isViewModalOpen}
            onClose={() => handleViewModalOpenChange(false)}
            animal={selectedAnimal}
            weightRecords={weightRecords}
            role={role}
        />
      )}
    </div>
  );
}
