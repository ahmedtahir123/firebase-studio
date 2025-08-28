
// This is a new file: src/components/admin/locations/location-form-dialog.tsx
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
import { addLocationAction, updateLocationAction } from '@/app/actions';
import { useTransition, useEffect } from 'react';
import { Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Location } from '@/lib/types';

const formSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
});

type LocationFormValues = z.infer<typeof formSchema>;

interface LocationFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  location?: Location;
  farmerId: string;
}

export function LocationFormDialog({ open, onOpenChange, location, farmerId }: LocationFormDialogProps) {
  const [isSubmitting, startSubmittingTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<LocationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
    },
  });

  useEffect(() => {
    if (location) {
        form.reset(location);
    } else {
        form.reset({
            name: '',
        });
    }
  }, [location, form, open]);

  async function onSubmit(values: LocationFormValues) {
    startSubmittingTransition(async () => {
        try {
            const locationData = { ...values, farmer_id: farmerId };

            if (location) {
                 await updateLocationAction(location.id, locationData);
                 toast({
                    title: "Location Updated!",
                    description: `${values.name} has been updated.`
                });
            } else {
                await addLocationAction(locationData);
                toast({
                    title: "Location Added!",
                    description: `${values.name} has been added.`
                });
            }
            onOpenChange(false);
            router.refresh(); 
        } catch (error) {
            let errorMessage = `Failed to ${location ? 'update' : 'add'} location`;
            if (error instanceof Error) {
                errorMessage = error.message;
            }
             toast({
                variant: 'destructive',
                title: `Failed to ${location ? 'Update' : 'Add'} Location`,
                description: errorMessage,
            });
        }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{location ? 'Edit Location' : 'Add New Location'}</DialogTitle>
          <DialogDescription>
            {location ? "Update this location's name." : 'Enter the name for a new location on your farm.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Barn A, Pen 3" {...field} />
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
                {location ? 'Update Location' : 'Add Location'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
