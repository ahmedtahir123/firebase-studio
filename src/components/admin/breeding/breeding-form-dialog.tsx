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
import { BREEDING_EVENT_TYPES } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import type { BreedingEventWithAnimalNames, Animal, BreedingEvent } from '@/lib/types';
import { useEffect, useTransition } from 'react';
import { addBreedingEventAction, updateBreedingEventAction } from '@/app/actions';
import { useRouter } from 'next/navigation';

const formSchema = z.object({
  male_animal_id: z.string().min(1, 'Please select a sire.'),
  female_animal_id: z.string().min(1, 'Please select a dam.'),
  event_type: z.enum(BREEDING_EVENT_TYPES),
  event_date: z.date({ required_error: 'An event date is required.' }),
  expected_due_date: z.date().optional(),
  notes: z.string().optional(),
});

type BreedingFormValues = z.infer<typeof formSchema>;

interface BreedingFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event?: BreedingEventWithAnimalNames;
  animals: Animal[];
}

export function BreedingFormDialog({ open, onOpenChange, event, animals }: BreedingFormDialogProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, startSubmittingTransition] = useTransition();

  const maleAnimals = animals.filter(a => a.gender === 'male' && a.is_breeding_stock);
  const femaleAnimals = animals.filter(a => a.gender === 'female' && a.is_breeding_stock);

  const form = useForm<BreedingFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      event_type: 'mating',
    },
  });

  useEffect(() => {
    if (event) {
      form.reset({
        ...event,
        event_date: new Date(event.event_date),
        expected_due_date: event.expected_due_date ? new Date(event.expected_due_date) : undefined,
      });
    } else {
      form.reset({
        male_animal_id: undefined,
        female_animal_id: undefined,
        event_type: 'mating',
        event_date: new Date(),
        expected_due_date: undefined,
        notes: '',
      });
    }
  }, [event, form, open]);


  function onSubmit(values: BreedingFormValues) {
    startSubmittingTransition(async () => {
        try {
            const eventData: Omit<BreedingEvent, 'id'> = {
                ...values,
                event_date: values.event_date.toISOString(),
                expected_due_date: values.expected_due_date?.toISOString(),
                notes: values.notes || '',
            };
            if (event) {
                await updateBreedingEventAction(event.id, eventData);
                toast({
                    title: `Breeding Event Updated!`,
                    description: `The event has been updated in the system.`
                });
            } else {
                await addBreedingEventAction(eventData);
                toast({
                    title: `Breeding Event Saved!`,
                    description: `The event has been added to the system.`
                });
            }
            onOpenChange(false);
            router.refresh();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: `Failed to ${event ? 'Update' : 'Save'} Event`,
                description: 'An error occurred while saving the breeding event. Please try again.',
            });
        }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{event ? 'Edit Breeding Event' : 'Add New Breeding Event'}</DialogTitle>
          <DialogDescription>
            {event ? 'Update the details of the breeding event.' : 'Enter the details of the new breeding event to log it.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="male_animal_id"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Sire (Male)</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select sire" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {maleAnimals.map(animal => <SelectItem key={animal.id} value={animal.id}>{animal.name}</SelectItem>)}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="female_animal_id"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Dam (Female)</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select dam" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {femaleAnimals.map(animal => <SelectItem key={animal.id} value={animal.id}>{animal.name}</SelectItem>)}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="event_type"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Event Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                            <SelectTrigger>
                            <SelectValue placeholder="Select event type" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {BREEDING_EVENT_TYPES.map(type => <SelectItem key={type} value={type} className="capitalize">{type.replace('_', ' ')}</SelectItem>)}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="event_date"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Event Date</FormLabel>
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
                name="expected_due_date"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Expected Due Date (Optional)</FormLabel>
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

             <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Mating observed to be successful..." {...field} />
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
                {event ? 'Update Event' : 'Save Event'}
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
