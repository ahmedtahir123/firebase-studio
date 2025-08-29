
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
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { PAYMENT_STATUSES, PAYMENT_TYPES } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import type { PaymentWithNames, Animal, Payment, Customer, UserRole } from '@/lib/types';
import { useEffect, useTransition } from 'react';
import { addPaymentAction, updatePaymentAction } from '@/app/actions';
import { useRouter } from 'next/navigation';

const createFormSchema = (role: UserRole) => {
    const isAdmin = role === 'super_admin';
    return z.object({
        customer_id: z.string().optional(),
        animal_id: z.string().optional(),
        farmer_id: z.string({ required_error: "Farmer is required." }).min(1, "Farmer is required."),
        amount: z.coerce.number().positive('Amount must be positive'),
        payment_type: isAdmin ? z.literal('monthly_rearing') : z.enum(PAYMENT_TYPES),
        payment_status: z.enum(PAYMENT_STATUSES),
        due_date: z.date({ required_error: "A due date is required." }),
        paid_date: z.date().optional().nullable(),
        notes: z.string().optional(),
      }).refine(data => isAdmin || (!!data.customer_id && !!data.animal_id), {
          message: "Customer and Animal are required for this user role.",
          path: ['customer_id'], // you can point to a specific field
      });
};

type PaymentFormValues = z.infer<ReturnType<typeof createFormSchema>>;

interface PaymentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment?: PaymentWithNames;
  animals: Animal[];
  customers: Customer[];
  role: UserRole;
  farmers: Customer[];
  farmerId: string;
}

export function PaymentFormDialog({ open, onOpenChange, payment, animals, customers, role, farmers, farmerId }: PaymentFormDialogProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, startSubmittingTransition] = useTransition();
  const isSuperAdmin = role === 'super_admin';
  const formSchema = createFormSchema(role);


  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      payment_type: 'monthly_rearing',
      payment_status: 'pending',
      farmer_id: isSuperAdmin ? undefined : farmerId,
    },
  });

  useEffect(() => {
    if (payment) {
      form.reset({
        ...payment,
        due_date: new Date(payment.due_date),
        paid_date: payment.paid_date ? new Date(payment.paid_date) : null,
      });
    } else {
      form.reset({
        customer_id: '',
        animal_id: undefined,
        amount: undefined,
        payment_type: 'monthly_rearing',
        payment_status: 'pending',
        due_date: new Date(),
        paid_date: null,
        notes: '',
        farmer_id: isSuperAdmin ? undefined : farmerId,
      });
    }
  }, [payment, form, open, isSuperAdmin, farmerId]);


  function onSubmit(values: PaymentFormValues) {
    startSubmittingTransition(async () => {
        try {
            const paymentData: Omit<Payment, 'id'> = {
                ...values,
                farmer_id: values.farmer_id!,
                due_date: values.due_date.toISOString(),
                paid_date: values.payment_status === 'paid' 
                    ? (values.paid_date || new Date()).toISOString()
                    : undefined,
                notes: values.notes || '',
            }

            if (payment) {
                await updatePaymentAction(payment.id, paymentData);
                toast({
                    title: `Payment Updated!`,
                    description: `The payment has been updated in the system.`
                });
            } else {
                 await addPaymentAction(paymentData);
                 toast({
                    title: `Payment Saved!`,
                    description: `The payment has been added in the system.`
                });
            }
            onOpenChange(false);
            router.refresh();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: `Failed to ${payment ? 'Update' : 'Save'} Payment`,
                description: 'An error occurred while saving the payment. Please try again.',
            });
        }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{payment ? 'Edit Payment' : 'Add New Payment'}</DialogTitle>
          <DialogDescription>
            {payment ? 'Update the details of the payment.' : 'Enter the details of the new payment to log it.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {isSuperAdmin ? (
                <FormField
                    control={form.control}
                    name="farmer_id"
                    render={({ field }) => (
                      <FormItem>
                          <FormLabel>Farmer</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                              <SelectTrigger>
                              <SelectValue placeholder="Select a farmer" />
                              </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                              {farmers.map(farmer => <SelectItem key={farmer.id} value={farmer.id}>{farmer.farm_name || farmer.full_name}</SelectItem>)}
                          </SelectContent>
                          </Select>
                          <FormMessage />
                      </FormItem>
                    )}
                  />
            ) : (
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="customer_id"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Customer</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select a customer" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {customers.map(customer => <SelectItem key={customer.id} value={customer.id}>{customer.full_name}</SelectItem>)}
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="animal_id"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Animal</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select an animal" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {animals.map(animal => <SelectItem key={animal.id} value={animal.id}>{animal.name}</SelectItem>)}
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </div>
            )}


             <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="payment_type"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Payment Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={isSuperAdmin}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select a type" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {PAYMENT_TYPES.map(type => <SelectItem key={type} value={type} className="capitalize">{type.replace('_', ' ')}</SelectItem>)}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Amount (PKR)</FormLabel>
                        <FormControl>
                        <Input type="number" placeholder="5000" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="payment_status"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select a status" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {PAYMENT_STATUSES.map(status => <SelectItem key={status} value={status} className="capitalize">{status}</SelectItem>)}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="due_date"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Due Date</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                >
                                {field.value ? (
                                    format(field.value, "PPP")
                                ) : (
                                    <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
             <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Payment for May rearing" {...field} />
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
                {payment ? 'Update Payment' : 'Save Payment'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
