
// This is a new file: src/components/admin/breeds/breed-form-dialog.tsx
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
import { addBreedAction, updateBreedAction } from '@/app/actions';
import { useTransition, useEffect } from 'react';
import { Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Breed } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ANIMAL_TYPES } from '@/lib/constants';

const formSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  animal_type: z.enum(ANIMAL_TYPES),
});

type BreedFormValues = z.infer<typeof formSchema>;

interface BreedFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  breed?: Breed;
  farmerId: string;
}

export function BreedFormDialog({ open, onOpenChange, breed, farmerId }: BreedFormDialogProps) {
  const [isSubmitting, startSubmittingTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<BreedFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      animal_type: 'cow',
    },
  });

  useEffect(() => {
    if (breed) {
        form.reset(breed);
    } else {
        form.reset({
            name: '',
            animal_type: 'cow',
        });
    }
  }, [breed, form, open]);

  async function onSubmit(values: BreedFormValues) {
    startSubmittingTransition(async () => {
        try {
            const breedData = { ...values, farmer_id: farmerId };

            if (breed) {
                 await updateBreedAction(breed.id, breedData);
                 toast({
                    title: "Breed Updated!",
                    description: `${values.name} has been updated.`
                });
            } else {
                await addBreedAction(breedData);
                toast({
                    title: "Breed Added!",
                    description: `${values.name} has been added.`
                });
            }
            onOpenChange(false);
            router.refresh(); 
        } catch (error) {
            let errorMessage = `Failed to ${breed ? 'update' : 'add'} breed`;
            if (error instanceof Error) {
                errorMessage = error.message;
            }
             toast({
                variant: 'destructive',
                title: `Failed to ${breed ? 'Update' : 'Add'} Breed`,
                description: errorMessage,
            });
        }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{breed ? 'Edit Breed' : 'Add New Breed'}</DialogTitle>
          <DialogDescription>
            {breed ? "Update this breed's details." : 'Enter the details for the new breed.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Breed Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Sahiwal" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="animal_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Animal Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select animal type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ANIMAL_TYPES.map(type => <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>)}
                      </SelectContent>
                    </Select>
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
                {breed ? 'Update Breed' : 'Add Breed'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
