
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
import { CustomerFormDialog } from './customer-form-dialog';
import type { Customer, UserRole } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  farmerId: string;
  role: UserRole;
  farmers: Customer[];
}

export function CustomerDataTable<TData, TValue>({
  columns,
  data,
  farmerId,
  role,
  farmers,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selectedCustomer, setSelectedCustomer] = React.useState<Customer | undefined>(undefined);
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
        openEditDialog: (customer: Customer) => {
            setSelectedCustomer(customer);
            setIsFormOpen(true);
        },
        role,
    }
  });
  
  const handleOpenChange = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) {
      setSelectedCustomer(undefined);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between py-4 gap-4">
        <div className="flex items-center gap-2 flex-1">
            <Input
            placeholder="Filter by name..."
            value={(table.getColumn('full_name')?.getFilterValue() as string) ?? ''}
            onChange={(event) =>
                table.getColumn('full_name')?.setFilterValue(event.target.value)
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
            Add Customer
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
                  No customers found.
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
      <CustomerFormDialog 
        open={isFormOpen} 
        onOpenChange={handleOpenChange} 
        customer={selectedCustomer} 
        farmerId={farmerId} 
      />
    </div>
  );
}
