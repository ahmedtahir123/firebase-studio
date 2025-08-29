

'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, addDoc, doc, setDoc, deleteDoc, serverTimestamp, Timestamp, query, where, limit, getDoc, collectionGroup, orderBy } from 'firebase/firestore';
import type { Animal, AnimalForSale, AnimalWithOwner, Expense, Payment, PaymentWithNames, BreedingEvent, WeightRecord, Customer, Location, Breed, CustomerWithFarmer } from '@/lib/types';
import { serializeFirestoreTimestamp } from '@/lib/utils';
import { MOCK_ADMIN_USER } from '@/lib/constants';


// Note: In a real app, you'd implement proper error handling and possibly pagination.
const isSuperAdmin = (farmerId: string) => farmerId === MOCK_ADMIN_USER.id;

// LOCATIONS
export async function getLocations(farmerId: string): Promise<Location[]> {
    const locationsCol = collection(db, 'locations');
    const q = isSuperAdmin(farmerId) ? locationsCol : query(locationsCol, where('farmer_id', '==', farmerId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Location));
}

export async function addLocation(locationData: Omit<Location, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'locations'), locationData);
    return docRef.id;
}

export async function updateLocation(locationId: string, locationData: Partial<Omit<Location, 'id'>>): Promise<void> {
    await setDoc(doc(db, 'locations', locationId), locationData, { merge: true });
}

export async function deleteLocation(locationId: string): Promise<void> {
    await deleteDoc(doc(db, 'locations', locationId));
}

// BREEDS
export async function getBreeds(farmerId: string): Promise<Breed[]> {
    const breedsCol = collection(db, 'breeds');
    const q = isSuperAdmin(farmerId) ? breedsCol : query(breedsCol, where('farmer_id', '==', farmerId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Breed));
}

export async function addBreed(breedData: Omit<Breed, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'breeds'), breedData);
    return docRef.id;
}

export async function updateBreed(breedId: string, breedData: Partial<Omit<Breed, 'id'>>): Promise<void> {
    await setDoc(doc(db, 'breeds', breedId), breedData, { merge: true });
}

export async function deleteBreed(breedId: string): Promise<void> {
    await deleteDoc(doc(db, 'breeds', breedId));
}


export async function getAnimals(farmerId: string): Promise<Animal[]> {
  const animalsCol = collection(db, 'animals');
  const q = isSuperAdmin(farmerId) ? animalsCol : query(animalsCol, where('farmer_id', '==', farmerId));
  const animalSnapshot = await getDocs(q);
  const animalList = animalSnapshot.docs.map(doc => {
    const data = doc.data();
    // Serialize a top-level timestamp
    const created_date = data.created_date instanceof Timestamp ? serializeFirestoreTimestamp(data.created_date) : new Date().toISOString();
    const updated_date = data.updated_date instanceof Timestamp ? serializeFirestoreTimestamp(data.updated_date) : new Date().toISOString();

    return { id: doc.id, ...data, created_date, updated_date } as Animal;
  });
  return animalList;
}

export async function getAnimalsWithOwners(farmerId: string): Promise<AnimalWithOwner[]> {
    const [animals, customers, farmers] = await Promise.all([
      getAnimals(farmerId), 
      getCustomersOnly(MOCK_ADMIN_USER.id), // Fetch all customers for mapping
      getFarmers(),
    ]);
    const allLocations = await getLocations(farmerId);
    
    const ownerMap = new Map();
    customers.forEach(c => ownerMap.set(c.id, c.full_name));
    farmers.forEach(f => ownerMap.set(f.id, f.farm_name || f.full_name));

    const locationMap = new Map(allLocations.map(l => [l.id, l.name]));

    return animals.map(animal => ({
        ...animal,
        owner_name: ownerMap.get(animal.owner_id) || 'Unknown Owner',
        location_name: locationMap.get(animal.location_id) || 'N/A',
    }));
}

export async function getAnimalsForSale(): Promise<AnimalForSale[]> {
    const animalsCol = collection(db, 'animals');
    const q = query(animalsCol, where('for_sale', '==', true));
    const [animalSnapshot, farmers] = await Promise.all([
        getDocs(q),
        getFarmers(),
    ]);

    const farmerMap = new Map(farmers.map(f => [f.id, f]));

    const animalList = animalSnapshot.docs.map(doc => {
      const data = doc.data() as Animal;
      const farmer = farmerMap.get(data.farmer_id);
      
      const created_date = data.created_date instanceof Timestamp ? serializeFirestoreTimestamp(data.created_date as unknown as Timestamp) : new Date().toISOString();
      const updated_date = data.updated_date instanceof Timestamp ? serializeFirestoreTimestamp(data.updated_date as unknown as Timestamp) : new Date().toISOString();
  
      return { 
        ...data, 
        id: doc.id,
        created_date, 
        updated_date,
        seller_name: farmer?.farm_name || farmer?.full_name || 'Unknown Seller',
        farm_location: farmer?.farm_location || 'N/A',
        seller_phone: farmer?.phone_number || 'N/A',
      } as AnimalForSale;
    });
    return animalList;
}
  
export async function getAnimalsByOwner(ownerId: string): Promise<Animal[]> {
    const animalsCol = collection(db, 'animals');
    const q = query(animalsCol, where('owner_id', '==', ownerId));
    const animalSnapshot = await getDocs(q);
    const animalList = animalSnapshot.docs.map(doc => {
        const data = doc.data();
        const created_date = data.created_date instanceof Timestamp ? serializeFirestoreTimestamp(data.created_date) : new Date().toISOString();
        const updated_date = data.updated_date instanceof Timestamp ? serializeFirestoreTimestamp(data.updated_date) : new Date().toISOString();
        return { id: doc.id, ...data, created_date, updated_date } as Animal;
    });
    return animalList;
}


export async function addAnimal(animalData: Omit<Animal, 'id' | 'created_date' | 'updated_date'>): Promise<string> {
    const animalsCol = collection(db, 'animals');
    const docRef = await addDoc(animalsCol, {
        ...animalData,
        created_date: serverTimestamp(),
        updated_date: serverTimestamp(),
    });
    return docRef.id;
}

export async function updateAnimal(animalId: string, animalData: Partial<Omit<Animal, 'id'>>): Promise<void> {
    const animalRef = doc(db, 'animals', animalId);
    await setDoc(animalRef, {
        ...animalData,
        updated_date: serverTimestamp(),
    }, { merge: true });
}

export async function deleteAnimal(animalId: string): Promise<void> {
    const animalRef = doc(db, 'animals', animalId);
    await deleteDoc(animalRef);
}

// Weight Records
export async function getWeightRecords(animalId: string): Promise<WeightRecord[]> {
    const recordsCol = collection(db, 'weight_records');
    // REMOVED: orderBy('date_recorded', 'asc') to prevent needing a composite index. Sorting is now done on the client.
    const q = query(recordsCol, where('animal_id', '==', animalId));
    const recordSnapshot = await getDocs(q);
    const recordList = recordSnapshot.docs.map(doc => {
      const data = doc.data();
      const date_recorded = data.date_recorded instanceof Timestamp ? serializeFirestoreTimestamp(data.date_recorded) : new Date().toISOString();
      return { id: doc.id, ...data, date_recorded, photos: data.photos || [] } as WeightRecord;
    });
    // Sort in code instead of in the query
    return recordList.sort((a, b) => new Date(a.date_recorded).getTime() - new Date(b.date_recorded).getTime());
}

export async function getWeightRecordsForAnimals(animalIds: string[]): Promise<Map<string, WeightRecord[]>> {
    const recordsMap = new Map<string, WeightRecord[]>();
    if (animalIds.length === 0) {
        return recordsMap;
    }
    // This could be optimized with 'in' query if animalIds length <= 30
    const recordsCol = collection(db, 'weight_records');
    const q = query(recordsCol, where('animal_id', 'in', animalIds));
    const snapshot = await getDocs(q);
    
    snapshot.forEach(doc => {
        const data = doc.data();
        const date_recorded = data.date_recorded instanceof Timestamp ? serializeFirestoreTimestamp(data.date_recorded) : new Date().toISOString();
        const record = { id: doc.id, ...data, date_recorded, photos: data.photos || [] } as WeightRecord;
        
        const records = recordsMap.get(record.animal_id) || [];
        records.push(record);
        recordsMap.set(record.animal_id, records);
    });

    // Sort records for each animal
    recordsMap.forEach((records, animalId) => {
        records.sort((a, b) => new Date(a.date_recorded).getTime() - new Date(b.date_recorded).getTime());
    });
    
    return recordsMap;
}

export async function addWeightRecord(recordData: Omit<WeightRecord, 'id'>): Promise<string> {
    const recordsCol = collection(db, 'weight_records');
    const docRef = await addDoc(recordsCol, {
        ...recordData,
        date_recorded: Timestamp.fromDate(new Date(recordData.date_recorded)),
    });
    return docRef.id;
}


// Expenses
export async function getExpenses(farmerId: string): Promise<Expense[]> {
    const expensesCol = collection(db, 'expenses');
    const q = isSuperAdmin(farmerId) ? expensesCol : query(expensesCol, where('farmer_id', '==', farmerId));
    const expenseSnapshot = await getDocs(q);
    const expenseList = expenseSnapshot.docs.map(doc => {
      const data = doc.data();
      const expense_date = data.expense_date instanceof Timestamp ? serializeFirestoreTimestamp(data.expense_date) : new Date().toISOString();
      return { id: doc.id, ...data, expense_date } as Expense;
    });
    return expenseList;
  }
  
  export async function addExpense(expenseData: Omit<Expense, 'id'>): Promise<string> {
      const expensesCol = collection(db, 'expenses');
      // Convert ISO string date back to Firestore Timestamp for storing
      const docRef = await addDoc(expensesCol, {
          ...expenseData,
          expense_date: Timestamp.fromDate(new Date(expenseData.expense_date)),
      });
      return docRef.id;
  }
  
  export async function updateExpense(expenseId: string, expenseData: Partial<Omit<Expense, 'id'>>): Promise<void> {
      const expenseRef = doc(db, 'expenses', expenseId);
      const dataToUpdate: any = { ...expenseData };
      if (expenseData.expense_date) {
        dataToUpdate.expense_date = Timestamp.fromDate(new Date(expenseData.expense_date));
      }
      await setDoc(expenseRef, dataToUpdate, { merge: true });
  }
  
  export async function deleteExpense(expenseId: string): Promise<void> {
      const expenseRef = doc(db, 'expenses', expenseId);
      await deleteDoc(expenseRef);
  }

// Payments
export async function getPayments(farmerId: string): Promise<Payment[]> {
    const paymentsCol = collection(db, 'payments');
    const q = isSuperAdmin(farmerId) ? paymentsCol : query(paymentsCol, where('farmer_id', '==', farmerId));
    const paymentSnapshot = await getDocs(q);
    const paymentList = paymentSnapshot.docs.map(doc => {
      const data = doc.data();
      const due_date = data.due_date instanceof Timestamp ? serializeFirestoreTimestamp(data.due_date) : new Date().toISOString();
      const paid_date = data.paid_date instanceof Timestamp ? serializeFirestoreTimestamp(data.paid_date) : undefined;
      return { id: doc.id, ...data, due_date, paid_date } as Payment;
    });
    return paymentList;
}

export async function getPaymentsForMonth(farmerId: string, startDate: Date, endDate: Date, animalId?: string): Promise<Payment[]> {
    const paymentsCol = collection(db, 'payments');
    
    // Simplified query to avoid composite index
    let q = query(paymentsCol, where('farmer_id', '==', farmerId));
    
    const paymentSnapshot = await getDocs(q);

    const startTimestamp = startDate.getTime();
    const endTimestamp = endDate.getTime();

    const paymentList = paymentSnapshot.docs.map(doc => {
        const data = doc.data();
        const due_date = data.due_date instanceof Timestamp ? serializeFirestoreTimestamp(data.due_date) : new Date().toISOString();
        const paid_date = data.paid_date instanceof Timestamp ? serializeFirestoreTimestamp(data.paid_date) : undefined;
        return { id: doc.id, ...data, due_date, paid_date } as Payment;
    });
    
    // Filter in code to avoid composite indexes
    return paymentList.filter(p => {
        const dueDate = new Date(p.due_date).getTime();
        const isDateInRange = dueDate >= startTimestamp && dueDate <= endTimestamp;
        if (!isDateInRange) return false;
        if (animalId) return p.animal_id === animalId;
        return true;
    });
}


export async function getPaymentsWithNames(farmerId: string): Promise<PaymentWithNames[]> {
    const [payments, animals, customers, farmers] = await Promise.all([
        getPayments(farmerId),
        getAnimals(MOCK_ADMIN_USER.id), // Fetch all animals for mapping
        getCustomersOnly(MOCK_ADMIN_USER.id), // Fetch all customers for mapping
        getFarmers(),
    ]);

    const animalMap = new Map(animals.map((a) => [a.id, a.name]));
    const customerMap = new Map(customers.map((c) => [c.id, c.full_name]));
    const farmerMap = new Map(farmers.map((f) => [f.id, f.farm_name || f.full_name]));

    return payments.map((p) => ({
        ...p,
        animal_name: p.animal_id ? animalMap.get(p.animal_id) : undefined,
        customer_name: p.customer_id ? customerMap.get(p.customer_id) : undefined,
        farmer_name: farmerMap.get(p.farmer_id) || 'N/A',
    }));
}

export async function addPayment(paymentData: Omit<Payment, 'id'>): Promise<string> {
    const paymentsCol = collection(db, 'payments');
    const docRef = await addDoc(paymentsCol, {
        ...paymentData,
        due_date: Timestamp.fromDate(new Date(paymentData.due_date)),
        paid_date: paymentData.paid_date ? Timestamp.fromDate(new Date(paymentData.paid_date)) : null,
    });
    return docRef.id;
}

export async function updatePayment(paymentId: string, paymentData: Partial<Omit<Payment, 'id'>>): Promise<void> {
    const paymentRef = doc(db, 'payments', paymentId);
    const dataToUpdate: any = { ...paymentData };
    if (paymentData.due_date) {
        dataToUpdate.due_date = Timestamp.fromDate(new Date(paymentData.due_date));
    }
     if (paymentData.paid_date) {
        dataToUpdate.paid_date = Timestamp.fromDate(new Date(paymentData.paid_date));
    } else if (paymentData.paid_date === undefined) {
        dataToUpdate.paid_date = null;
    }
    await setDoc(paymentRef, dataToUpdate, { merge: true });
}

export async function deletePayment(paymentId: string): Promise<void> {
    const paymentRef = doc(db, 'payments', paymentId);
    await deleteDoc(paymentRef);
}

// Breeding Events
export async function getBreedingEvents(farmerId: string): Promise<BreedingEvent[]> {
    const eventsCol = collection(db, 'breeding_events');
    const q = isSuperAdmin(farmerId) ? eventsCol : query(eventsCol, where('farmer_id', '==', farmerId));
    const eventSnapshot = await getDocs(q);
    const eventList = eventSnapshot.docs.map(doc => {
      const data = doc.data();
      const event_date = data.event_date instanceof Timestamp ? serializeFirestoreTimestamp(data.event_date) : new Date().toISOString();
      const expected_due_date = data.expected_due_date instanceof Timestamp ? serializeFirestoreTimestamp(data.expected_due_date) : undefined;
      return { id: doc.id, ...data, event_date, expected_due_date } as BreedingEvent;
    });
    return eventList;
}

export async function addBreedingEvent(eventData: Omit<BreedingEvent, 'id'>): Promise<string> {
    const eventsCol = collection(db, 'breeding_events');
    const docRef = await addDoc(eventsCol, {
        ...eventData,
        event_date: Timestamp.fromDate(new Date(eventData.event_date)),
        expected_due_date: eventData.expected_due_date ? Timestamp.fromDate(new Date(eventData.expected_due_date)) : null,
    });
    return docRef.id;
}

export async function updateBreedingEvent(eventId: string, eventData: Partial<Omit<BreedingEvent, 'id'>>): Promise<void> {
    const eventRef = doc(db, 'breeding_events', eventId);
    const dataToUpdate: any = { ...eventData };
    if (eventData.event_date) {
        dataToUpdate.event_date = Timestamp.fromDate(new Date(eventData.event_date));
    }
    if (eventData.expected_due_date) {
        dataToUpdate.expected_due_date = Timestamp.fromDate(new Date(eventData.expected_due_date));
    } else if (eventData.expected_due_date === undefined) {
        dataToUpdate.expected_due_date = null;
    }
    await setDoc(eventRef, dataToUpdate, { merge: true });
}

export async function deleteBreedingEvent(eventId: string): Promise<void> {
    const eventRef = doc(db, 'breeding_events', eventId);
    await deleteDoc(eventRef);
}


// Customers/Users
export async function getCustomers(farmerId: string): Promise<Customer[]> {
    const customersCol = collection(db, 'customers');
    // For super admin, we get ALL users. For a farmer, we only get their own customers.
    const q = isSuperAdmin(farmerId) 
      ? customersCol 
      : query(customersCol, where('farmer_id', '==', farmerId));

    const customerSnapshot = await getDocs(q);
    const customerList = customerSnapshot.docs.map(doc => {
      const data = doc.data();
      const created_date = data.created_date instanceof Timestamp ? serializeFirestoreTimestamp(data.created_date) : new Date().toISOString();
      return { id: doc.id, ...data, created_date } as Customer;
    });
    return customerList;
}

export async function getFarmerById(farmerId: string): Promise<Customer | null> {
    const farmerRef = doc(db, 'customers', farmerId);
    const docSnap = await getDoc(farmerRef);

    if (!docSnap.exists() || docSnap.data().type !== 'farmer') {
        return null;
    }
    const data = docSnap.data();
    const created_date = data.created_date instanceof Timestamp ? serializeFirestoreTimestamp(data.created_date) : new Date().toISOString();
    return { id: docSnap.id, ...data, created_date } as Customer;
}


export async function getFarmers(): Promise<Customer[]> {
    const customersCol = collection(db, 'customers');
    const q = query(customersCol, where('type', '==', 'farmer'));
    const snapshot = await getDocs(q);
    const farmerList = snapshot.docs.map(doc => {
        const data = doc.data();
        const created_date = data.created_date instanceof Timestamp ? serializeFirestoreTimestamp(data.created_date) : new Date().toISOString();
        return { id: doc.id, ...data, created_date } as Customer;
    });
    return farmerList;
}

export async function getCustomersOnly(farmerId: string): Promise<CustomerWithFarmer[]> {
    const customersCol = collection(db, 'customers');
    // For super admin, fetch all customers. For farmers, fetch only their own.
    const q = isSuperAdmin(farmerId) 
        ? query(customersCol, where('type', '==', 'customer'))
        : query(customersCol, where('type', '==', 'customer'), where('farmer_id', '==', farmerId));

    const snapshot = await getDocs(q);
    const customerList = snapshot.docs.map(doc => {
        const data = doc.data();
        const created_date = data.created_date instanceof Timestamp ? serializeFirestoreTimestamp(data.created_date) : new Date().toISOString();
        return { id: doc.id, ...data, created_date } as Customer;
    });

    // To display farmer name, we need all farmers, regardless of who is logged in.
    const farmers = await getFarmers();
    const farmerMap = new Map(farmers.map(f => [f.id, f.farm_name || f.full_name]));

    return customerList.map(customer => ({
        ...customer,
        farmer_name: customer.farmer_id ? farmerMap.get(customer.farmer_id) || 'N/A' : 'N/A'
    }));
}

export async function getCustomerByEmail(email: string): Promise<Customer | null> {
    const customersCol = collection(db, 'customers');
    const q = query(customersCol, where('email', '==', email), limit(1));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return null;
    }
    const docData = snapshot.docs[0].data();
    const created_date = docData.created_date instanceof Timestamp ? serializeFirestoreTimestamp(docData.created_date) : new Date().toISOString();
    return { id: snapshot.docs[0].id, ...docData, created_date } as Customer;
}

export async function getCustomerByPhone(phoneNumber: string): Promise<Customer | null> {
    const customersCol = collection(db, 'customers');
    const q = query(customersCol, where('phone_number', '==', phoneNumber), limit(1));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return null;
    }
    const docData = snapshot.docs[0].data();
    const created_date = docData.created_date instanceof Timestamp ? serializeFirestoreTimestamp(docData.created_date) : new Date().toISOString();
    return { id: snapshot.docs[0].id, ...docData, created_date } as Customer;
}
  
export async function addCustomer(customerData: Omit<Customer, 'id' | 'role' | 'created_date'>): Promise<string> {
    const customersCol = collection(db, 'customers');
    
    let role: 'farmer' | 'customer' = 'customer';
    if(customerData.type === 'farmer'){
        role = 'farmer'
    }

    const docRef = await addDoc(customersCol, {
        ...customerData,
        role: role,
        created_date: serverTimestamp(),
    });
    return docRef.id;
}

export async function updateCustomer(customerId: string, customerData: Partial<Omit<Customer, 'id' | 'role'>>): Promise<void> {
    const customerRef = doc(db, 'customers', customerId);
    const dataToUpdate: any = { ...customerData };
    if (customerData.type) {
        dataToUpdate.role = customerData.type === 'farmer' ? 'farmer' : 'customer';
    }
    await setDoc(customerRef, dataToUpdate, { merge: true });
}

export async function deleteCustomer(customerId: string): Promise<void> {
    const customerRef = doc(db, 'customers', customerId);
    await deleteDoc(customerRef);
}
