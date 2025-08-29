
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
  FormDescription,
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  ANIMAL_TYPES,
  GENDERS,
  HEALTH_STATUSES,
  MOCK_ADMIN_USER
} from '@/lib/constants';
import { Switch } from '@/components/ui/switch';
import { getAnimalValuation, addAnimalAction, updateAnimalAction } from '@/app/actions';
import { useState, useTransition, useEffect, useRef } from 'react';
import { Loader, WandSparkles, Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useRouter } from 'next/navigation';
import type { Animal, Breed, Customer, Location } from '@/lib/types';
import Image from 'next/image';
import { storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import { Progress } from '@/components/ui/progress';

const formSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  type: z.enum(ANIMAL_TYPES),
  breed_id: z.string().min(1, 'Breed is required'),
  age_months: z.coerce.number().int().positive('Age must be positive'),
  current_weight: z.coerce.number().positive('Weight must be positive'),
  initial_weight: z.coerce.number().positive('Weight must be positive'),
  owner_id: z.string().min(1, 'An owner is required.'),
  health_status: z.enum(HEALTH_STATUSES),
  gender: z.enum(GENDERS),
  location_id: z.string().min(1, 'Location is required'),
  vaccinations: z.string().optional(),
  feeding_notes: z.string().optional(),
  lineage_notes: z.string().optional(),
  for_sale: z.boolean().default(false),
  is_breeding_stock: z.boolean().default(false),
  estimated_value: z.coerce.number().optional(),
  monthly_cost: z.coerce.number().optional(),
  sale_price: z.coerce.number().optional(),
  initial_photos: z.array(z.string()).optional(),
});

type AnimalFormValues = z.infer<typeof formSchema>;

interface AnimalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  animal?: Animal;
  owners: Customer[];
  breeds: Breed[];
  locations: Location[];
  farmerId: string;
}

export function AnimalFormDialog({ open, onOpenChange, animal, owners, breeds, locations, farmerId }: AnimalFormDialogProps) {
  const [isAiValuating, startAiValuationTransition] = useTransition();
  const [isSubmitting, startSubmittingTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [aiReasoning, setAiReasoning] = useState('');
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<AnimalFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      type: 'cow',
      age_months: 12,
      current_weight: 100,
      initial_weight: 50,
      health_status: 'good',
      gender: 'male',
      for_sale: false,
      is_breeding_stock: false,
      initial_photos: ['https://picsum.photos/seed/new-animal-placeholder/400/300'],
    },
  });

  const isForSale = form.watch('for_sale');
  const animalType = form.watch('type');
  const initialPhotos = form.watch('initial_photos');
  
  const filteredBreeds = breeds.filter(b => b.animal_type === animalType);

  useEffect(() => {
    if (animal) {
        form.reset({
            ...animal,
            initial_photos: animal.initial_photos.length > 0 ? animal.initial_photos : ['https://picsum.photos/seed/new-animal-placeholder/400/300'],
        });
    } else {
        form.reset({
            name: '',
            type: 'cow',
            breed_id: undefined,
            age_months: 12,
            current_weight: 100,
            initial_weight: 50,
            owner_id: farmerId, // Default to the farmer being the owner
            health_status: 'good',
            gender: 'male',
            location_id: undefined,
            vaccinations: '',
            feeding_notes: '',
            lineage_notes: '',
            for_sale: false,
            is_breeding_stock: false,
            estimated_value: undefined,
            monthly_cost: undefined,
            sale_price: undefined,
            initial_photos: ['https://picsum.photos/seed/new-animal-placeholder/400/300'],
        });
    }
  }, [animal, form, open, farmerId]);

  async function onSubmit(values: AnimalFormValues) {
    startSubmittingTransition(async () => {
        try {
            const selectedBreed = breeds.find(b => b.id === values.breed_id);
            const selectedLocation = locations.find(l => l.id === values.location_id);
            const selectedOwner = owners.find(o => o.id === values.owner_id);
            
            const animalData = {
                ...values,
                farmer_id: farmerId,
                breed: selectedBreed?.name || 'N/A',
                location: selectedLocation?.name || 'N/A',
                sale_price: values.for_sale ? values.sale_price : undefined,
                owner_type: selectedOwner?.type,
            };

            if (animal) {
                 await updateAnimalAction(animal.id, animalData);
                 toast({
                    title: "Animal Updated!",
                    description: `${values.name} has been updated in the system.`
                });
            } else {
                const fullAnimalData = {
                    ...animalData,
                    current_photos: values.initial_photos, // Start current photo as initial
                    created_by: MOCK_ADMIN_USER.id, 
                };
                await addAnimalAction(fullAnimalData as any);
                toast({
                    title: "Animal Saved!",
                    description: `${values.name} has been added to the system.`
                });
            }
            onOpenChange(false);
            router.refresh(); 
        } catch (error) {
             toast({
                variant: 'destructive',
                title: `Failed to ${animal ? 'Update' : 'Save'} Animal`,
                description: 'An error occurred while saving the animal. Please try again.',
            });
        }
    })
  }

  const handleAiValuation = () => {
    const { breed_id, age_months, current_weight } = form.getValues();
    const breed = breeds.find(b => b.id === breed_id);
    if (!breed || !age_months || !current_weight) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please provide breed, age, and weight for AI valuation.',
      });
      return;
    }
    startAiValuationTransition(async () => {
      try {
        const result = await getAnimalValuation({
          breed: breed.name,
          ageMonths: age_months,
          weight: current_weight,
        });
        form.setValue('estimated_value', result.estimatedValue);
        setAiReasoning(result.reasoning);
        toast({
            title: "AI Valuation Complete",
            description: `Estimated value is ${result.estimatedValue}.`
        })
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'AI Valuation Failed',
          description:
            'Could not get an estimate. Please try again.',
        });
      }
    });
  };

  const getOwnerDisplayName = (owner: Customer) => {
    if (owner.type === 'farmer') {
      return `${owner.farm_name} (Farm)`;
    }
    return `${owner.full_name} (Customer)`;
  }
  
  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
        const storageRef = ref(storage, `animal-photos/${uuidv4()}-${file.name}`);
        const uploadTask = uploadBytes(storageRef, file);

        // This is a simplified progress simulation. For real progress, you'd use uploadTask.on('state_changed', ...)
        setUploadProgress(50);

        await uploadTask;
        const downloadURL = await getDownloadURL(storageRef);

        setUploadProgress(100);
        form.setValue('initial_photos', [downloadURL]);

        toast({
            title: "Upload Successful",
            description: "New animal photo has been uploaded.",
        });

    } catch (error) {
        console.error("Upload failed", error);
        toast({
            variant: "destructive",
            title: "Upload Failed",
            description: "Could not upload the image. Please try again.",
        });
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] md:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{animal ? 'Edit Animal' : 'Add New Animal'}</DialogTitle>
          <DialogDescription>
            {animal ? 'Update the details for this animal.' : 'Enter the details of the new animal to add it to your farm records.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                    <ScrollArea className="h-[60vh] pr-6">
                    <div className="space-y-6">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Name / Identifier</FormLabel>
                                <FormControl>
                                <Input placeholder="e.g., Raja" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Type</FormLabel>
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
                        <FormField
                            control={form.control}
                            name="breed_id"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Breed</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value} disabled={!animalType}>
                                <FormControl>
                                    <SelectTrigger>
                                    <SelectValue placeholder="Select a breed" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {filteredBreeds.map(breed => <SelectItem key={breed.id} value={breed.id}>{breed.name}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        </div>
                        <div className="grid md:grid-cols-3 gap-4">
                        <FormField
                            control={form.control}
                            name="gender"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Gender</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                    <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                {GENDERS.map(gender => <SelectItem key={gender} value={gender} className="capitalize">{gender}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="health_status"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Health Status</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                    <SelectValue placeholder="Select health status" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                {HEALTH_STATUSES.map(status => <SelectItem key={status} value={status} className="capitalize">{status.replace("_", " ")}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="age_months"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Age (months)</FormLabel>
                                <FormControl>
                                <Input type="number" placeholder="12" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="current_weight"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Current Weight (kg)</FormLabel>
                                    <FormControl>
                                    <Input type="number" placeholder="450" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="initial_weight"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Initial Weight (kg)</FormLabel>
                                    <FormControl>
                                    <Input type="number" placeholder="150" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="owner_id"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Owner</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                    <SelectValue placeholder="Select an owner" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {owners.map(owner => <SelectItem key={owner.id} value={owner.id}>{getOwnerDisplayName(owner)}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="location_id"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Location on Farm</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                    <SelectValue placeholder="Select a location" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {locations.map(location => <SelectItem key={location.id} value={location.id}>{location.name}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="estimated_value"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Estimated Value (PKR)</FormLabel>
                                <div className="flex gap-2">
                                    <FormControl>
                                    <Input type="number" placeholder="350000" {...field} />
                                    </FormControl>
                                    <Popover>
                                    <PopoverTrigger asChild>
                                        <Button type="button" variant="outline" onClick={handleAiValuation} disabled={isAiValuating} className="w-auto">
                                        {isAiValuating ? ( <Loader className="animate-spin" /> ) : <WandSparkles />}
                                        <span className="sr-only">Get AI Valuation</span>
                                        </Button>
                                    </PopoverTrigger>
                                    {aiReasoning && (
                                        <PopoverContent>
                                            <p className="text-sm font-semibold">AI Valuation Reasoning:</p>
                                            <p className="text-sm text-muted-foreground">{aiReasoning}</p>
                                        </PopoverContent>
                                    )}
                                    </Popover>
                                </div>
                                <FormDescription>Enter value or use AI estimate.</FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                                control={form.control}
                                name="monthly_cost"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Monthly Rearing Cost (PKR)</FormLabel>
                                    <FormControl>
                                    <Input type="number" placeholder="e.g., 15000" {...field} />
                                    </FormControl>
                                    <FormDescription>Estimated monthly upkeep cost.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </div>

                        <div className="space-y-4">
                            <FormField
                            control={form.control}
                            name="vaccinations"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Vaccination Notes</FormLabel>
                                <FormControl>
                                <Textarea placeholder="e.g., Fully vaccinated..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                            <FormField
                            control={form.control}
                            name="feeding_notes"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Feeding Notes</FormLabel>
                                <FormControl>
                                <Textarea placeholder="e.g., High-protein diet..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 pt-4">
                        <FormField
                            control={form.control}
                            name="is_breeding_stock"
                            render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                <FormLabel>Breeding Stock</FormLabel>
                                <FormDescription>
                                    Mark as part of the breeding program.
                                </FormDescription>
                                </div>
                                <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                                </FormControl>
                            </FormItem>
                            )}
                        />
                            <FormField
                            control={form.control}
                            name="for_sale"
                            render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                <FormLabel>List for Sale</FormLabel>
                                <FormDescription>
                                    Make this animal available on the marketplace.
                                </FormDescription>
                                </div>
                                <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                                </FormControl>
                            </FormItem>
                            )}
                        />
                        </div>
                        {isForSale && (
                            <FormField
                                control={form.control}
                                name="sale_price"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Sale Price (PKR)</FormLabel>
                                    <FormControl>
                                    <Input type="number" placeholder="Enter sale price" {...field} />
                                    </FormControl>
                                    <FormDescription>Set the price for the marketplace listing.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        )}
                    </div>
                    </ScrollArea>
                </div>
                <div className="md:col-span-1 space-y-4">
                    <FormLabel>Initial Photo</FormLabel>
                     <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="image/*" />
                    <div className="rounded-lg border bg-muted w-full aspect-video flex items-center justify-center relative group">
                        {isUploading ? (
                             <div className="w-full px-4 text-center">
                                <p className="text-sm mb-2">Uploading...</p>
                                <Progress value={uploadProgress} />
                             </div>
                        ) : (
                            <>
                                {initialPhotos && initialPhotos.length > 0 ? (
                                    <Image src={initialPhotos[0]} alt="Initial animal photo" layout="fill" objectFit="cover" className="rounded-lg" />
                                ) : (
                                    <div className="text-muted-foreground flex flex-col items-center">
                                        <Camera className="w-12 h-12" />
                                        <p>No Photo</p>
                                    </div>
                                )}
                                <Button type="button" size="sm" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                                    <Camera className="mr-2 h-4 w-4" /> Change
                                </Button>
                            </>
                        )}
                    </div>
                    <FormDescription>
                        This is the first photo of the animal. Progress photos can be added later with weight records.
                    </FormDescription>
                </div>
            </div>
            <DialogFooter className="pt-6">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || isUploading}>
                {(isSubmitting || isUploading) && <Loader className="animate-spin mr-2" />}
                {animal ? 'Update Animal' : 'Save Animal'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
