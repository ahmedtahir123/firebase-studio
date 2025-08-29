

'use client';

import type { Animal, UserRole, WeightRecord } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '../ui/scroll-area';
import Image from 'next/image';
import { Badge } from '../ui/badge';
import { WeightProgressChart } from '../charts/weight-progress-chart';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { format, parseISO } from 'date-fns';
import { Button } from '../ui/button';
import { PlusCircle, Camera } from 'lucide-react';
import { useState, useMemo } from 'react';
import { WeightRecordFormDialog } from './weight-record-form-dialog';
import { useRouter } from 'next/navigation';

interface AnimalProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  animal: Animal;
  weightRecords: WeightRecord[];
  role: UserRole;
}

export function AnimalProgressModal({
  isOpen,
  onClose,
  animal,
  weightRecords: initialWeightRecords,
  role,
}: AnimalProgressModalProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [weightRecords, setWeightRecords] = useState(initialWeightRecords);
  const router = useRouter();

  const totalGain = animal.current_weight - animal.initial_weight;
  const isFarmer = role === 'farmer' || role === 'super_admin';

  const handleFormClose = (newRecord?: WeightRecord) => {
    setIsFormOpen(false);
    if (newRecord) {
        // Optimistically update the UI
        setWeightRecords(prev => [...prev, newRecord].sort((a, b) => new Date(b.date_recorded).getTime() - new Date(a.date_recorded).getTime()));
        router.refresh(); // Re-fetch server data to ensure consistency
    }
  }

  const sortedWeightRecords = useMemo(() => 
    [...weightRecords].sort((a, b) => parseISO(b.date_recorded).getTime() - parseISO(a.date_recorded).getTime())
  , [weightRecords]);

  const latestPhoto = useMemo(() => {
    const recordWithPhoto = sortedWeightRecords.find(r => r.photos && r.photos.length > 0);
    return recordWithPhoto?.photos[0] || animal.current_photos[0];
  }, [sortedWeightRecords, animal.current_photos]);


  return (
    <>
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full h-[90vh]">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Progress for {animal.name}</DialogTitle>
            {isFarmer && (
                <Button size="sm" onClick={() => setIsFormOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Weight Record
                </Button>
            )}
          </div>
        </DialogHeader>
        <ScrollArea className="h-full pr-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-1">
            <div className="lg:col-span-1 space-y-6">
              <Card>
                <CardHeader>
                    <CardTitle>Key Details</CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                    <p><strong className="font-semibold">Breed:</strong> <span className="capitalize">{animal.breed}</span></p>
                    <div className="flex items-center gap-2"><strong className="font-semibold">Health:</strong> <Badge variant="outline" className="capitalize">{animal.health_status.replace('_', ' ')}</Badge></div>
                    <p><strong className="font-semibold">Location:</strong> {animal.location}</p>
                    <p><strong className="font-semibold">Vaccinations:</strong> {animal.vaccinations || 'N/A'}</p>
                    <p><strong className="font-semibold">Feeding:</strong> {animal.feeding_notes || 'N/A'}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                    <CardTitle>Weight Progress</CardTitle>
                </CardHeader>
                 <CardContent className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <p className="text-2xl font-bold">{animal.initial_weight}<span className="text-sm font-normal">kg</span></p>
                        <p className="text-xs text-muted-foreground">Initial</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{animal.current_weight}<span className="text-sm font-normal">kg</span></p>
                        <p className="text-xs text-muted-foreground">Current</p>
                    </div>
                    <div className="col-span-2">
                        <p className="text-3xl font-bold text-green-600">+{totalGain.toFixed(1)}<span className="text-lg font-normal">kg</span></p>
                        <p className="text-sm text-muted-foreground">Total Gain</p>
                    </div>
                 </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Before & After</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-center font-semibold mb-2">Initial Photo</p>
                            <Image src={animal.initial_photos[0]} alt="Initial photo" width={300} height={225} className="rounded-lg object-cover" data-ai-hint={`${animal.type}`} />
                        </div>
                         <div>
                            <p className="text-center font-semibold mb-2">Most Recent Photo</p>
                            <Image src={latestPhoto} alt="Current photo" width={300} height={225} className="rounded-lg object-cover" data-ai-hint={`${animal.type}`} />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Weight Progression</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <WeightProgressChart data={sortedWeightRecords} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Weight History Log</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Photo</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Weight (kg)</TableHead>
                                    <TableHead>Notes</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedWeightRecords.map(record => (
                                    <TableRow key={record.id}>
                                        <TableCell>
                                            {record.photos && record.photos.length > 0 ? (
                                                <Image src={record.photos[0]} alt="Progress" width={48} height={36} className="rounded-md object-cover" />
                                            ) : (
                                                <div className="w-12 h-9 bg-muted rounded-md flex items-center justify-center">
                                                    <Camera className="w-4 h-4 text-muted-foreground" />
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>{format(parseISO(record.date_recorded), 'MMM dd, yyyy')}</TableCell>
                                        <TableCell>{record.weight}</TableCell>
                                        <TableCell>{record.notes || 'N/A'}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
    <WeightRecordFormDialog
        open={isFormOpen}
        onOpenChange={handleFormClose}
        animalId={animal.id}
    />
    </>
  );
}
