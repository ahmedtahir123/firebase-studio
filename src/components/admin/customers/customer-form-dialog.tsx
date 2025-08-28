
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '@/components/ui/select';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { addCustomerAction, updateCustomerAction } from '@/app/actions';
import { useTransition, useEffect } from 'react';
import { Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Customer, UserType } from '@/lib/types';
import { MOCK_ADMIN_USER } from '@/lib/constants';

const USER_TYPES: UserType[] = ['customer', 'farmer'];

const formSchema = z.object({
  full_name: z.string().min(2, 'Name is too short'),
  email: z.string().email('Invalid email address'),
  phone_number: z.string().min(1, 'Phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  type: z.enum(USER_TYPES),
  farmer_id: z.string().optional(), // For customers, this will be set to the logged in farmer's ID
});

type CustomerFormValues = z.infer<typeof formSchema>;

interface CustomerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer;
  farmerId?: string; // Logged in farmer's ID
  defaultUserType?: UserType;
}

export function CustomerFormDialog({ open, onOpenChange, customer, farmerId, defaultUserType = 'customer' }: CustomerFormDialogProps) {
  const [isSubmitting, startSubmittingTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone_number: '',
      password: '',
      type: defaultUserType,
    },
  });

  const dialogTitle = defaultUserType === 'farmer' ? 'Farmer' : 'User';

  useEffect(() => {
    if (customer) {
        form.reset(customer);
    } else {
        form.reset({
            full_name: '',
            email: '',
            phone_number: '',
            password: '',
            type: defaultUserType,
        });
    }
  }, [customer, form, open, defaultUserType]);

  async function onSubmit(values: CustomerFormValues) {
    startSubmittingTransition(async () => {
        try {
            // If the logged-in user is a farmer, associate the new customer with them.
            if (farmerId && values.type === 'customer') {
                values.farmer_id = farmerId;
            } else {
                // Super admin is creating the farmer
                values.farmer_id = MOCK_ADMIN_USER.id;
            }

            if (customer) {
                 await updateCustomerAction(customer.id, values);
                 toast({
                    title: `${dialogTitle} Updated!`,
                    description: `${values.full_name}'s record has been updated.`
                });
            } else {
                await addCustomerAction(values);
                toast({
                    title: `${dialogTitle} Added!`,
                    description: `${values.full_name} has been added to the system.`
                });
            }
            onOpenChange(false);
            router.refresh(); 
        } catch (error) {
            let errorMessage = `Failed to ${customer ? 'Update' : 'Add'} ${dialogTitle}`;
            if (error instanceof Error) {
                errorMessage = error.message;
            }
             toast({
                variant: 'destructive',
                title: `Failed to ${customer ? `Update` : `Add`} ${dialogTitle}`,
                description: errorMessage,
            });
        }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{customer ? `Edit ${dialogTitle}` : `Add New ${dialogTitle}`}</DialogTitle>
          <DialogDescription>
            {customer ? `Update this ${dialogTitle.toLowerCase()}'s details.` : `Enter the details for the new ${dialogTitle.toLowerCase()} account.`}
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
                      <Input type="email" placeholder="e.g., sadiq@example.com" {...field} />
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
              <div className="grid grid-cols-2 gap-4">
               <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>User Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={!!defaultUserType}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select user type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {USER_TYPES.map(type => <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader className="animate-spin mr-2" />}
                {customer ? `Update ${dialogTitle}` : `Add ${dialogTitle}`}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

