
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
import { useFieldArray, useForm } from 'react-hook-form';
import * as z from 'zod';
import { addCustomerAction, updateCustomerAction, addLocationAction } from '@/app/actions';
import { useTransition, useEffect } from 'react';
import { Loader, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Customer, UserType } from '@/lib/types';
import { MOCK_ADMIN_USER } from '@/lib/constants';

const USER_TYPES: UserType[] = ['customer', 'farmer'];

// We need a conditional schema because password is required for new users, but not for existing ones.
const createFormSchema = (isEditing: boolean) => z.object({
  full_name: z.string().min(2, 'Name is too short'),
  email: z.string().email('Invalid email address'),
  phone_number: z.string().min(1, 'Phone number is required'),
  password: z.string().optional(),
  type: z.enum(USER_TYPES),
  farmer_id: z.string().optional(),
  farm_name: z.string().optional(),
  farm_location: z.string().optional(), // Main location
  locations: z.array(z.object({ name: z.string().min(1, "Location name can't be empty.") })).optional(),
}).refine(data => {
    if (data.type === 'farmer' && (!data.farm_name || data.farm_name.length < 2)) {
        return false;
    }
    return true;
}, {
    message: 'Farm name is required for farmers.',
    path: ['farm_name'],
}).refine(data => {
    if (!isEditing && (!data.password || data.password.length < 6)) {
      return false; // For new users, password is required and must be >= 6
    }
    return true;
}, {
    message: "Password must be at least 6 characters.",
    path: ["password"],
}).refine(data => {
    if (isEditing && data.password && data.password.length > 0 && data.password.length < 6) {
        return false; // For existing users, if password is provided, it must be >= 6
    }
    return true;
}, {
    message: "Password must be at least 6 characters.",
    path: ["password"],
});

type CustomerFormValues = z.infer<ReturnType<typeof createFormSchema>>;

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
  const isEditing = !!customer;

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(createFormSchema(isEditing)),
    defaultValues: {
      full_name: '',
      email: '',
      phone_number: '',
      password: '',
      type: defaultUserType,
      farm_name: '',
      farm_location: '',
      locations: [{ name: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "locations"
  });

  const dialogTitle = form.watch('type') === 'farmer' ? 'Farmer' : 'User';
  const userType = form.watch('type');

  useEffect(() => {
    if (customer) {
        form.reset({
            ...customer,
            password: '', // Don't pre-fill password
            locations: [{name: customer.farm_location || ''}] // For edit, we just show the main location.
        });
    } else {
        form.reset({
            full_name: '',
            email: '',
            phone_number: '',
            password: '',
            type: defaultUserType,
            farm_name: '',
            farm_location: '',
            locations: [{ name: '' }],
        });
    }
  }, [customer, form, open, defaultUserType]);

  async function onSubmit(values: CustomerFormValues) {
    startSubmittingTransition(async () => {
        try {
            // If the logged-in user is a farmer, associate the new customer with them.
            if (farmerId && values.type === 'customer') {
                values.farmer_id = farmerId;
            } else if (values.type === 'farmer') {
                // When a super admin creates a farmer, the farmer is its "own" farmer record for association purposes
            } else {
                // Super admin is creating the customer without a specific farmer context
                values.farmer_id = MOCK_ADMIN_USER.id;
            }

            // Set main farm location from the first item in the locations array if it exists
            if (values.type === 'farmer' && values.locations && values.locations.length > 0) {
                values.farm_location = values.locations[0].name;
            }

            if (customer) {
                 const updateData: Partial<CustomerFormValues> = { ...values };
                 if (!updateData.password) {
                    delete updateData.password;
                 }
                 await updateCustomerAction(customer.id, updateData);
                 toast({
                    title: `${dialogTitle} Updated!`,
                    description: `${values.full_name}'s record has been updated.`
                });
            } else {
                const newUserId = await addCustomerAction(values as any);
                if (values.type === 'farmer') {
                    // Make the farmer their own farmer_id for data scoping
                    await updateCustomerAction(newUserId, { farmer_id: newUserId });
                    
                    // Add all specified locations for the new farmer
                    if (values.locations && values.locations.length > 0) {
                        for (const location of values.locations) {
                            if (location.name) { // Ensure we don't save empty locations
                                await addLocationAction({ name: location.name, farmer_id: newUserId });
                            }
                        }
                    }
                }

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
      <DialogContent className="sm:max-w-lg">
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
               {userType === 'farmer' && (
                 <>
                    <FormField
                        control={form.control}
                        name="farm_name"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Farm Name</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., Khan Dairy Farm" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                     <div>
                        <FormLabel>Farm Locations</FormLabel>
                        <div className="space-y-2 pt-2">
                        {fields.map((field, index) => (
                            <FormField
                            key={field.id}
                            control={form.control}
                            name={`locations.${index}.name`}
                            render={({ field }) => (
                                <FormItem>
                                <div className="flex items-center gap-2">
                                    <FormControl>
                                        <Input {...field} placeholder={`e.g., Barn ${index + 1}`} />
                                    </FormControl>
                                    {fields.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="icon"
                                            onClick={() => remove(index)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                        ))}
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => append({ name: "" })}
                        >
                            Add Location
                        </Button>
                    </div>
                 </>
               )}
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
              <div className="grid grid-cols-2 gap-4">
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
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>User Type</FormLabel>
                    <Select onValueChange={(value) => {
                        field.onChange(value);
                        if (value === 'farmer') {
                            form.setValue('farmer_id', undefined);
                        }
                    }} value={field.value} disabled={!!customer}>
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

    