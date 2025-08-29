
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
import { useFieldArray, useForm } from 'react-hook-form';
import * as z from 'zod';
import { addCustomerAction, updateCustomerAction, addLocationAction } from '@/app/actions';
import { useTransition, useEffect } from 'react';
import { Loader, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Customer } from '@/lib/types';

const editSchema = z.object({
    full_name: z.string().min(2, 'Name is too short'),
    email: z.string().email('Invalid email address'),
    phone_number: z.string().min(1, 'Phone number is required'),
    farm_name: z.string().min(2, 'Farm name must be at least 2 characters.'),
    password: z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal('')),
    locations: z.array(z.object({ name: z.string().min(1, "Location name can't be empty.") })),
    monthly_rearing_fee: z.coerce.number().optional(),
});

const createSchema = editSchema.extend({
    password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type FarmerFormValues = z.infer<typeof createSchema>;

interface FarmerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  farmer?: Customer;
}

export function FarmerFormDialog({ open, onOpenChange, farmer }: FarmerFormDialogProps) {
  const [isSubmitting, startSubmittingTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();
  const isEditing = !!farmer;

  const form = useForm<FarmerFormValues>({
    resolver: zodResolver(isEditing ? editSchema : createSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone_number: '',
      password: '',
      farm_name: '',
      locations: [{ name: '' }],
      monthly_rearing_fee: 0,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "locations"
  });

  useEffect(() => {
    if (farmer) {
        // Note: For editing, we don't fetch/display all locations to keep the form simple.
        // Location management is a separate concern. Here we allow editing core farmer details.
        form.reset({
            full_name: farmer.full_name,
            email: farmer.email,
            phone_number: farmer.phone_number,
            farm_name: farmer.farm_name,
            password: '',
            locations: [{name: farmer.farm_location || ''}],
            monthly_rearing_fee: farmer.monthly_rearing_fee || 0,
        });
    } else {
        form.reset({
            full_name: '',
            email: '',
            phone_number: '',
            password: '',
            farm_name: '',
            locations: [{ name: '' }],
            monthly_rearing_fee: 0,
        });
    }
  }, [farmer, form, open]);

  async function onSubmit(values: FarmerFormValues) {
    startSubmittingTransition(async () => {
        try {
            const farmerData: Partial<Customer> & { locations?: {name: string}[] } = {
                ...values,
                type: 'farmer',
                farm_location: values.locations && values.locations.length > 0 ? values.locations[0].name : '',
            };

            if (farmer) {
                 if (!farmerData.password) {
                    delete farmerData.password;
                 }
                 // Location editing isn't handled in this form to keep it simple.
                 // We only update the core farmer details.
                 delete farmerData.locations;

                 await updateCustomerAction(farmer.id, farmerData);
                 toast({
                    title: `Farmer Updated!`,
                    description: `${values.full_name}'s record has been updated.`
                });
            } else {
                const newUserId = await addCustomerAction(farmerData as any);
                // Make the farmer their own farmer_id for data scoping
                await updateCustomerAction(newUserId, { farmer_id: newUserId });
                
                // Add all specified locations for the new farmer
                if (values.locations) {
                    for (const location of values.locations) {
                        if (location.name) {
                            await addLocationAction({ name: location.name, farmer_id: newUserId });
                        }
                    }
                }
                
                toast({
                    title: `Farmer Added!`,
                    description: `${values.full_name} has been added to the system.`
                });
            }
            onOpenChange(false);
            router.refresh(); 
        } catch (error) {
            let errorMessage = `Failed to ${farmer ? 'Update' : 'Add'} Farmer`;
            if (error instanceof Error) {
                errorMessage = error.message;
            }
             toast({
                variant: 'destructive',
                title: `Failed to ${farmer ? `Update` : `Add`} Farmer`,
                description: errorMessage,
            });
        }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{farmer ? `Edit Farmer` : `Add New Farmer`}</DialogTitle>
          <DialogDescription>
            {farmer ? `Update this farmer's details.` : `Enter the details for the new farmer account.`}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="full_name"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                        <Input placeholder="e.g., Ahmed Shah" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="farm_name"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Farm Name</FormLabel>
                        <FormControl>
                        <Input placeholder="e.g., Shah Farms" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                        <Input type="email" placeholder="e.g., ahmed@shahfarms.com" {...field} disabled={!!farmer}/>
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
                            <Input type="password" placeholder={farmer ? "New password (optional)" : "••••••••"} {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                <FormField
                    control={form.control}
                    name="monthly_rearing_fee"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Default Monthly Fee (PKR)</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="15000" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
              </div>
              
              {!isEditing && (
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
              )}

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader className="animate-spin mr-2" />}
                {farmer ? `Update Farmer` : `Add Farmer`}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
