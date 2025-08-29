

// This is a new file: src/components/customer/weight-record-form-dialog.tsx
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
import { addWeightRecordAction } from '@/app/actions';
import { useTransition, useState } from 'react';
import { Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Camera } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Textarea } from '../ui/textarea';
import type { WeightRecord } from '@/lib/types';
import Image from 'next/image';


const formSchema = z.object({
  weight: z.coerce.number().positive('Weight must be a positive number.'),
  date_recorded: z.date({ required_error: 'A date is required.' }),
  notes: z.string().optional(),
  photos: z.array(z.string()).optional(),
});

type WeightRecordFormValues = z.infer<typeof formSchema>;

interface WeightRecordFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean, newRecord?: WeightRecord) => void;
  animalId: string;
}

export function WeightRecordFormDialog({ open, onOpenChange, animalId }: WeightRecordFormDialogProps) {
  const [isSubmitting, startSubmittingTransition] = useTransition();
  const { toast } = useToast();
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const form = useForm<WeightRecordFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      weight: undefined,
      date_recorded: new Date(),
      notes: '',
      photos: [],
    },
  });

  async function onSubmit(values: WeightRecordFormValues) {
    startSubmittingTransition(async () => {
        try {
            const recordData: Omit<WeightRecord, 'id' | 'photos'> & { photos: string[] } = {
                animal_id: animalId,
                weight: values.weight,
                date_recorded: values.date_recorded.toISOString(),
                notes: values.notes || '',
                photos: photoUrl ? [photoUrl] : [],
            };
            
            const newRecordId = await addWeightRecordAction(recordData);
            
            toast({
                title: "Weight Record Added!",
                description: `The new weight has been logged successfully.`
            });

            onOpenChange(false, { ...recordData, id: newRecordId, photos: recordData.photos });
            form.reset({
                weight: undefined,
                date_recorded: new Date(),
                notes: '',
                photos: [],
            });
            setPhotoUrl(null);

        } catch (error) {
             toast({
                variant: 'destructive',
                title: `Failed to Add Record`,
                description: 'An error occurred. Please try again.',
            });
        }
    })
  }

  const handleSimulatedUpload = () => {
    const randomId = Math.floor(Math.random() * 1000);
    const newPhotoUrl = `https://picsum.photos/seed/progress-${randomId}/400/300`;
    setPhotoUrl(newPhotoUrl);
    form.setValue('photos', [newPhotoUrl]);
    toast({
        title: "Photo Added!",
        description: "A new placeholder image has been set for this record.",
    });
  }


  return (
    <Dialog open={open} onOpenChange={(val) => onOpenChange(val)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Weight Record</DialogTitle>
          <DialogDescription>
            Log a new weight measurement for this animal.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weight (kg)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 455" {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                    control={form.control}
                    name="date_recorded"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Date Recorded</FormLabel>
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
                                disabled={(date) => date > new Date()}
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
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="e.g., Post-vaccination checkup" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div>
                    <FormLabel>Progress Photo</FormLabel>
                     <div className="mt-2 rounded-lg border bg-muted w-full aspect-video flex items-center justify-center relative group">
                        {photoUrl ? (
                            <Image src={photoUrl} alt="Progress photo" layout="fill" objectFit="cover" className="rounded-lg" />
                        ) : (
                            <div className="text-muted-foreground flex flex-col items-center">
                                <Camera className="w-12 h-12" />
                                <p>No Photo Added</p>
                            </div>
                        )}
                         <Button type="button" size="sm" variant="outline" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={handleSimulatedUpload}>
                            <Camera className="mr-2 h-4 w-4" /> Upload
                        </Button>
                    </div>
                  </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader className="animate-spin mr-2" />}
                Save Record
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
