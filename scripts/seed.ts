
import { db } from '../src/lib/firebase';
import { collection, writeBatch, getDocs, query } from 'firebase/firestore';
import { MOCK_FARMERS, MOCK_LOCATIONS, MOCK_BREEDS, MOCK_ANIMALS, MOCK_CUSTOMERS, MOCK_EXPENSES, MOCK_PAYMENTS } from '../src/lib/seed-data';
import { addCustomer, addBreed, addLocation, addAnimal, addExpense, addPayment, updateCustomer } from '../src/services/firestore';
import type { Customer, Breed, Location, Animal, Expense, Payment } from '@/lib/types';


async function clearAllData() {
    console.log('Clearing existing data...');
    const collections = ['customers', 'breeds', 'locations', 'animals', 'expenses', 'payments', 'breeding_events', 'weight_records'];
    const batch = writeBatch(db);

    for (const collectionName of collections) {
        const q = query(collection(db, collectionName));
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            console.log(`- Collection '${collectionName}' is already empty.`);
            continue;
        }
        console.log(`- Deleting ${snapshot.size} documents from '${collectionName}'...`);
        snapshot.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
    }

    await batch.commit();
    console.log('All existing data cleared successfully.');
}

async function seedDatabase() {
    try {
        await clearAllData();

        console.log('\nStarting database seeding...');

        // 1. Add Farmers
        const farmerIds: { [key: string]: string } = {};
        for (const farmerData of MOCK_FARMERS) {
            const farmerId = await addCustomer(farmerData as any);
            // A farmer's farmer_id is their own id
            await updateCustomer(farmerId, { farmer_id: farmerId });
            farmerIds[farmerData.email] = farmerId;
            console.log(`- Added Farmer: ${farmerData.farm_name} (ID: ${farmerId})`);
        }
        const shahFarmsId = farmerIds['ahmed@shahfarms.com'];
        const buttCattleId = farmerIds['bilal@butt-cattle.com'];


        // 2. Add Locations and Breeds for each farmer
        const breedIdMap = new Map<string, string>();
        const locationIdMap = new Map<string, string>();
        
        for (const location of MOCK_LOCATIONS) {
            const farmer_id = location.farmer_id === 'shah' ? shahFarmsId : buttCattleId;
            const locationId = await addLocation({ ...location, farmer_id });
            locationIdMap.set(`${farmer_id}-${location.name}`, locationId);
            console.log(`- Added Location: ${location.name} for farmer ${farmer_id}`);
        }
        
        for (const breed of MOCK_BREEDS) {
            const farmer_id = breed.farmer_id === 'shah' ? shahFarmsId : buttCattleId;
            const breedId = await addBreed({ ...breed, farmer_id });
            breedIdMap.set(`${farmer_id}-${breed.name}`, breedId);
            console.log(`- Added Breed: ${breed.name} for farmer ${farmer_id}`);
        }

        // 3. Add Customers for each farmer
        const customerIdMap = new Map<string, string>();
        for (const customer of MOCK_CUSTOMERS) {
            const farmer_id = customer.farmer_id === 'shah' ? shahFarmsId : buttCattleId;
            const customerId = await addCustomer({ ...customer, farmer_id } as any);
            customerIdMap.set(customer.email, customerId);
            console.log(`- Added Customer: ${customer.full_name} for farmer ${farmer_id}`);
        }

        // 4. Add Animals
        for (const animal of MOCK_ANIMALS) {
            const farmer_id = animal.farmer_id === 'shah' ? shahFarmsId : buttCattleId;
            let owner_id = farmer_id; // Default owner is the farmer
            if (animal.owner_email && customerIdMap.has(animal.owner_email)) {
                owner_id = customerIdMap.get(animal.owner_email)!;
            }

            const animalData = {
                ...animal,
                farmer_id,
                owner_id,
                breed_id: breedIdMap.get(`${farmer_id}-${animal.breed}`),
                location_id: locationIdMap.get(`${farmer_id}-${animal.location}`),
            } as any;
             // remove unnecessary temp fields
            delete animalData.owner_email;

            await addAnimal(animalData);
            console.log(`- Added Animal: ${animal.name}`);
        }

        // 5. Add Expenses
        for (const expense of MOCK_EXPENSES) {
            const farmer_id = expense.farmer_id === 'shah' ? shahFarmsId : buttCattleId;
            await addExpense({ ...expense, farmer_id } as Omit<Expense, 'id'>);
            console.log(`- Added Expense: ${expense.description}`);
        }

        // 6. Add Payments
        for (const payment of MOCK_PAYMENTS) {
            const farmer_id = payment.farmer_id === 'shah' ? shahFarmsId : buttCattleId;
            let customer_id = undefined;
            if (payment.customer_email && customerIdMap.has(payment.customer_email)) {
                customer_id = customerIdMap.get(payment.customer_email)!;
            }
            
            const paymentData = {
                ...payment,
                farmer_id,
                customer_id,
                animal_id: undefined, // simplify for seeding
            } as any;
            delete paymentData.customer_email;
            
            await addPayment(paymentData);
            console.log(`- Added Payment: ${payment.notes}`);
        }

        console.log('\nDatabase seeding completed successfully!');
    } catch (error) {
        console.error('\nError during database seeding:', error);
        process.exit(1);
    }
}

seedDatabase();
