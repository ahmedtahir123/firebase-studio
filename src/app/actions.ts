

'use server';

import { estimateAnimalValue } from '@/ai/flows/animal-valuation';
import type { EstimateAnimalValueInput } from '@/ai/flows/animal-valuation';
import { 
    addAnimal as addAnimalToDb, 
    updateAnimal as updateAnimalInDb, 
    deleteAnimal as deleteAnimalFromDb, 
    addExpense, 
    updateExpense as updateExpenseInDb, 
    deleteExpense as deleteExpenseFromDb,
    addPayment,
    updatePayment as updatePaymentInDb,
    deletePayment as deletePaymentFromDb,
    addBreedingEvent as addBreedingEventToDb,
    updateBreedingEvent as updateBreedingEventInDb,
    deleteBreedingEvent as deleteBreedingEventFromDb,
    addCustomer,
    updateCustomer as updateCustomerInDb,
    deleteCustomer as deleteCustomerFromDb,
    getCustomerByEmail,
    getCustomerByPhone,
    addLocation,
    updateLocation as updateLocationInDb,
    deleteLocation as deleteLocationFromDb,
    addBreed,
    updateBreed as updateBreedInDb,
    deleteBreed as deleteBreedFromDb,
    getFarmers,
    getPaymentsForMonth,
    getAnimalsByOwner,
    getAnimals as getAnimalsFromDb,
    addWeightRecord as addWeightRecordToDb,

} from '@/services/firestore';
import type { Animal, Expense, Payment, BreedingEvent, Customer, Location, Breed, WeightRecord } from '@/lib/types';
import { endOfMonth, startOfMonth } from 'date-fns';
import { seedDatabase } from '@/lib/seed-action';


export async function seedDatabaseAction(): Promise<{success: boolean; message: string}> {
    try {
        await seedDatabase();
        return { success: true, message: 'Database has been cleared and populated with sample data.' };
    } catch (error) {
        console.error('Error during database seeding action:', error);
        let message = "An unexpected error occurred during seeding.";
        if (error instanceof Error) {
            message = error.message;
        }
        return { success: false, message };
    }
}

export async function getAnimalValuation(input: EstimateAnimalValueInput) {
  try {
    const result = await estimateAnimalValue(input);
    return result;
  } catch (error) {
    console.error('Error getting animal valuation:', error);
    throw new Error('Failed to get AI valuation.');
  }
}

export async function addAnimalAction(animalData: Omit<Animal, 'id' | 'created_date' | 'updated_date'>) {
    try {
        const docId = await addAnimalToDb(animalData);
        // Add an initial weight record when adding an animal
        await addWeightRecordToDb({
            animal_id: docId,
            weight: animalData.initial_weight,
            date_recorded: new Date().toISOString(),
            notes: 'Initial weight recorded.',
            photos: animalData.initial_photos || []
        })
        return docId;
    } catch (error) {
        console.error('Error adding animal to firestore:', error);
        throw new Error('Failed to save animal.');
    }
}

export async function updateAnimalAction(animalId: string, animalData: Partial<Omit<Animal, 'id'>>) {
    try {
        await updateAnimalInDb(animalId, animalData);
    } catch (error) {
        console.error('Error updating animal in firestore:', error);
        throw new Error('Failed to update animal.');
    }
}

export async function deleteAnimalAction(animalId: string) {
    try {
        await deleteAnimalFromDb(animalId);
    } catch (error) {
        console.error('Error deleting animal from firestore:', error);
        throw new Error('Failed to delete animal.');
    }
}


export async function addExpenseAction(expenseData: Omit<Expense, 'id'>) {
    try {
        const docId = await addExpense(expenseData);
        return docId;
    } catch (error) {
        console.error('Error adding expense to firestore:', error);
        throw new Error('Failed to save expense.');
    }
}

export async function updateExpenseAction(expenseId: string, expenseData: Partial<Omit<Expense, 'id'>>) {
    try {
        await updateExpenseInDb(expenseId, expenseData);
    } catch (error) {
        console.error('Error updating expense in firestore:', error);
        throw new Error('Failed to update expense.');
    }
}

export async function deleteExpenseAction(expenseId: string) {
    try {
        await deleteExpenseFromDb(expenseId);
    } catch (error) {
        console.error('Error deleting expense from firestore:', error);
        throw new Error('Failed to delete expense.');
    }
}


export async function addPaymentAction(paymentData: Omit<Payment, 'id'>) {
    try {
        const docId = await addPayment(paymentData);
        return docId;
    } catch (error) {
        console.error('Error adding payment to firestore:', error);
        throw new Error('Failed to save payment.');
    }
}

export async function updatePaymentAction(paymentId: string, paymentData: Partial<Omit<Payment, 'id'>>) {
    try {
        await updatePaymentInDb(paymentId, paymentData);
    } catch (error) {
        console.error('Error updating payment in firestore:', error);
        throw new Error('Failed to update payment.');
    }
}

export async function deletePaymentAction(paymentId: string) {
    try {
        await deletePaymentFromDb(paymentId);
    } catch (error) {
        console.error('Error deleting payment from firestore:', error);
        throw new Error('Failed to delete payment.');
    }
}

export async function addBreedingEventAction(eventData: Omit<BreedingEvent, 'id'>) {
    try {
        const docId = await addBreedingEventToDb(eventData);
        return docId;
    } catch (error) {
        console.error('Error adding breeding event to firestore:', error);
        throw new Error('Failed to save breeding event.');
    }
}

export async function updateBreedingEventAction(eventId: string, eventData: Partial<Omit<BreedingEvent, 'id'>>) {
    try {
        await updateBreedingEventInDb(eventId, eventData);
    } catch (error) {
        console.error('Error updating breeding event in firestore:', error);
        throw new Error('Failed to update breeding event.');
    }
}

export async function deleteBreedingEventAction(eventId: string) {
    try {
        await deleteBreedingEventFromDb(eventId);
    } catch (error) {
        console.error('Error deleting breeding event from firestore:', error);
        throw new Error('Failed to delete breeding event.');
    }
}


export async function addCustomerAction(customerData: Omit<Customer, 'id' | 'role' | 'created_date'>): Promise<string> {
    try {
        if (!customerData.password) {
            throw new Error('Password is required for new users.');
        }

        const existingEmail = await getCustomerByEmail(customerData.email);
        if (existingEmail) {
            throw new Error('A user with this email already exists.');
        }

        const existingPhone = await getCustomerByPhone(customerData.phone_number);
        if (existingPhone) {
            throw new Error('A user with this phone number already exists.');
        }

        const docId = await addCustomer(customerData);
        return docId;
    } catch (error) {
        console.error('Error adding customer to firestore:', error);
        if (error instanceof Error) {
            throw error;
        }
        throw new Error('Failed to save customer.');
    }
}

export async function updateCustomerAction(customerId: string, customerData: Partial<Omit<Customer, 'id'>>) {
    try {
        await updateCustomerInDb(customerId, customerData);
    } catch (error) {
        console.error('Error updating customer in firestore:', error);
        throw new Error('Failed to update customer.');
    }
}

export async function deleteCustomerAction(customerId: string) {
    try {
        await deleteCustomerFromDb(customerId);
    } catch (error) {
        console.error('Error deleting customer from firestore:', error);
        throw new Error('Failed to delete customer.');
    }
}

// NOTE: This is a simplified login for demonstration. 
// In a production app, use Firebase Authentication for secure password handling.
export async function loginAction(credentials: {email: string; password: string;}): Promise<{success: boolean; message: string; customer?: Customer}> {
    try {
        const customer = await getCustomerByEmail(credentials.email);
        if (!customer) {
            return { success: false, message: 'No customer found with this email.' };
        }
        if (customer.password !== credentials.password) {
            return { success: false, message: 'Incorrect password.' };
        }

        return { success: true, message: 'Login successful.', customer: customer };

    } catch (error) {
        console.error('Error during login:', error);
        throw new Error('An error occurred during the login process.');
    }
}

// Locations
export async function addLocationAction(locationData: Omit<Location, 'id'>) {
    try {
        return await addLocation(locationData);
    } catch (error) {
        console.error('Error adding location:', error);
        throw new Error('Failed to save location.');
    }
}

export async function updateLocationAction(locationId: string, locationData: Partial<Omit<Location, 'id'>>) {
    try {
        await updateLocationInDb(locationId, locationData);
    } catch (error) {
        console.error('Error updating location:', error);
        throw new Error('Failed to update location.');
    }
}

export async function deleteLocationAction(locationId: string) {
    try {
        await deleteLocationFromDb(locationId);
    } catch (error) {
        console.error('Error deleting location:', error);
        throw new Error('Failed to delete location.');
    }
}

// Breeds
export async function addBreedAction(breedData: Omit<Breed, 'id'>) {
    try {
        return await addBreed(breedData);
    } catch (error) {
        console.error('Error adding breed:', error);
        throw new Error('Failed to save breed.');
    }
}

export async function updateBreedAction(breedId: string, breedData: Partial<Omit<Breed, 'id'>>) {
    try {
        await updateBreedInDb(breedId, breedData);
    } catch (error) {
        console.error('Error updating breed:', error);
        throw new Error('Failed to update breed.');
    }
}

export async function deleteBreedAction(breedId: string) {
    try {
        await deleteBreedFromDb(breedId);
    } catch (error) {
        console.error('Error deleting breed:', error);
        throw new Error('Failed to delete breed.');
    }
}


export async function generateMonthlyInvoicesAction(role: 'super_admin' | 'farmer', farmerId?: string) {
    try {
        const currentDate = new Date();
        const firstDay = startOfMonth(currentDate);
        const lastDay = endOfMonth(currentDate);
        let generatedCount = 0;

        if (role === 'super_admin') {
            const farmers = await getFarmers();
            
            for (const farmer of farmers) {
                if (farmer.monthly_rearing_fee && farmer.monthly_rearing_fee > 0) {
                    const existingPayments = await getPaymentsForMonth(farmer.id, firstDay, lastDay);
                    // Check for a farm-level fee (no customer, no animal)
                    const farmFeeExists = existingPayments.some(p => 
                        p.payment_type === 'monthly_rearing' && !p.customer_id && !p.animal_id
                    );
                    
                    if (!farmFeeExists) {
                        await addPaymentAction({
                            farmer_id: farmer.id,
                            amount: farmer.monthly_rearing_fee,
                            payment_type: 'monthly_rearing',
                            payment_status: 'pending',
                            due_date: lastDay.toISOString(),
                            notes: `Monthly farm fee for ${currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}.`
                        });
                        generatedCount++;
                    }
                }
            }
        } else if (role === 'farmer' && farmerId) {
            // A farmer generates invoices for all animals owned by their *customers*.
            const allFarmerAnimals = await getAnimalsFromDb(farmerId);
            const customerOwnedAnimals = allFarmerAnimals.filter(a => a.owner_type === 'customer' && a.owner_id !== farmerId);
            
            for (const animal of customerOwnedAnimals) {
                if (animal.monthly_cost && animal.monthly_cost > 0) {
                    const existingPayments = await getPaymentsForMonth(farmerId, firstDay, lastDay, animal.id);
                     // Check for an animal-specific fee
                     const animalFeeExists = existingPayments.some(p => 
                        p.payment_type === 'monthly_rearing' && p.animal_id === animal.id
                     );

                     if(!animalFeeExists) {
                        await addPaymentAction({
                            farmer_id: farmerId,
                            customer_id: animal.owner_id,
                            animal_id: animal.id,
                            amount: animal.monthly_cost,
                            payment_type: 'monthly_rearing',
                            payment_status: 'pending',
                            due_date: lastDay.toISOString(),
                            notes: `Monthly rearing for ${animal.name} - ${currentDate.toLocaleString('default', { month: 'long' })}`
                        });
                        generatedCount++;
                     }
                }
            }
        }

        return { success: true, message: `Successfully generated ${generatedCount} new invoices.` };
    } catch (error) {
        console.error('Error generating monthly invoices:', error);
        let message = "An unexpected error occurred.";
        if (error instanceof Error) {
            message = error.message;
        }
        return { success: false, message };
    }
}


export async function addWeightRecordAction(recordData: Omit<WeightRecord, 'id'>) {
    try {
        const docId = await addWeightRecordToDb(recordData);
        
        // Prepare data to update animal
        const animalUpdateData: Partial<Animal> = {
            current_weight: recordData.weight,
        };

        // If a new photo is added with the weight record, update the animal's current_photos
        if (recordData.photos && recordData.photos.length > 0) {
            animalUpdateData.current_photos = recordData.photos;
        }
        
        await updateAnimalAction(recordData.animal_id, animalUpdateData);

        return docId;
    } catch (error) {
        console.error('Error adding weight record:', error);
        throw new Error('Failed to save weight record.');
    }
}
