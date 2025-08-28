
'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { addCustomerAction, updateCustomerAction } from '@/app/actions';
import { useTransition, useEffect } from 'react';
import { Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Customer } from '@/lib/types';
import { MOCK_ADMIN_USER } from '@/lib/constants';

const createSchema = z.object({
    full_name: z.string().min(2, 'Name is too short'),
    email: z.string().email('Invalid email address'),
    phone_number: z.string().min(1, 'Phone number is required'),
    password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

const editSchema = z.object({
    full_name: z.string().min(2, 'Name is too short'),
    email: z.string().email('Invalid email address'),
    phone_number: z.string().min(1, 'Phone number is required'),
    password: z.string().min(6, { message: "Password must be at least 6 characters." }).optional().or(z.literal('')),
});

type CustomerFormValues = z.infer<typeof createSchema> | z.infer<typeof editSchema>;

interface CustomerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer;
  farmerId: string;
}

export function CustomerFormDialog({ open, onOpenChange, customer, farmerId }: CustomerFormDialogProps) {
  const [isSubmitting, startSubmittingTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();
  const isEditing = !!customer;

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(isEditing ? editSchema : createSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone_number: '',
      password: '',
    },
  });

  useEffect(() => {
    if (customer) {
        form.reset({
            full_name: customer.full_name,
            email: customer.email,
            phone_number: customer.phone_number,
            password: '',
        });
    } else {
        form.reset({
            full_name: '',
            email: '',
            phone_number: '',
            password: '',
        });
    }
  }, [customer, form, open]);

  async function onSubmit(values: CustomerFormValues) {
    startSubmittingTransition(async () => {
        try {
            const customerData: Partial<Customer> = {
                ...values,
                type: 'customer',
                farmer_id: farmerId || MOCK_ADMIN_USER.id,
            };

            if (customer) {
                 if (!customerData.password) {
                    delete customerData.password;
                 }
                 await updateCustomerAction(customer.id, customerData);
                 toast({
                    title: `Customer Updated!`,
                    description: `${values.full_name}'s record has been updated.`
                });
            } else {
                await addCustomerAction(customerData as Omit<Customer, 'id' | 'role' | 'created_date'>);
                toast({
                    title: `Customer Added!`,
                    description: `${values.full_name} has been added to the system.`
                });
            }
            onOpenChange(false);
            router.refresh(); 
        } catch (error) {
            let errorMessage = `Failed to ${customer ? 'Update' : 'Add'} Customer`;
            if (error instanceof Error) {
                errorMessage = error.message;
            }
             toast({
                variant: 'destructive',
                title: `Failed to ${customer ? `Update` : `Add`} Customer`,
                description: errorMessage,
            });
        }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{customer ? `Edit Customer` : `Add New Customer`}</DialogTitle>
          <DialogDescription>
            {customer ? `Update this customer's details.` : `Enter the details for the new customer account.`}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Sadiq Khan" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="e.g., sadiq@example.com" {...field} disabled={!!customer}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 03001234567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              </div>
               <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder={customer ? "New password (optional)" : "••••••••"} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader className="animate-spin mr-2" />}
                {customer ? `Update Customer` : `Add Customer`}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
