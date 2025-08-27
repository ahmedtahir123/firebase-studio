
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, addDoc, doc, setDoc, deleteDoc, serverTimestamp, Timestamp, query, where, limit } from 'firebase/firestore';
import type { Animal, AnimalWithOwner, Expense, Payment, PaymentWithNames, BreedingEvent, WeightRecord, Customer } from '@/lib/types';
import { serializeFirestoreTimestamp } from '@/lib/utils';


// Note: In a real app, you'd implement proper error handling and possibly pagination.

export async function getAnimals(): Promise<Animal[]> {
  const animalsCol = collection(db, 'animals');
  const animalSnapshot = await getDocs(animalsCol);
  const animalList = animalSnapshot.docs.map(doc => {
    const data = doc.data();
    // Serialize a top-level timestamp
    const created_date = data.created_date instanceof Timestamp ? serializeFirestoreTimestamp(data.created_date) : new Date().toISOString();
    const updated_date = data.updated_date instanceof Timestamp ? serializeFirestoreTimestamp(data.updated_date) : new Date().toISOString();

    return { id: doc.id, ...data, created_date, updated_date } as Animal;
  });
  return animalList;
}

export async function getAnimalsWithOwners(): Promise<AnimalWithOwner[]> {
    const [animals, customers] = await Promise.all([getAnimals(), getCustomers()]);
    const customerMap = new Map(customers.map(c => [c.id, c.full_name]));

    return animals.map(animal => ({
        ...animal,
        owner_name: customerMap.get(animal.owner_id) || 'Unknown Owner',
    }));
}

export async function getAnimalsForSale(): Promise<Animal[]> {
    const animalsCol = collection(db, 'animals');
    const q = query(animalsCol, where('for_sale', '==', true));
    const animalSnapshot = await getDocs(q);
    const animalList = animalSnapshot.docs.map(doc => {
      const data = doc.data();
      const created_date = data.created_date instanceof Timestamp ? serializeFirestoreTimestamp(data.created_date) : new Date().toISOString();
      const updated_date = data.updated_date instanceof Timestamp ? serializeFirestoreTimestamp(data.updated_date) : new Date().toISOString();
  
      return { id: doc.id, ...data, created_date, updated_date } as Animal;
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
    const q = query(recordsCol, where('animal_id', '==', animalId));
    const recordSnapshot = await getDocs(q);
    const recordList = recordSnapshot.docs.map(doc => {
      const data = doc.data();
      const date_recorded = data.date_recorded instanceof Timestamp ? serializeFirestoreTimestamp(data.date_recorded) : new Date().toISOString();
      return { id: doc.id, ...data, date_recorded } as WeightRecord;
    });
    return recordList;
}


// Expenses
export async function getExpenses(): Promise<Expense[]> {
    const expensesCol = collection(db, 'expenses');
    const expenseSnapshot = await getDocs(expensesCol);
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
export async function getPayments(): Promise<Payment[]> {
    const paymentsCol = collection(db, 'payments');
    const paymentSnapshot = await getDocs(paymentsCol);
    const paymentList = paymentSnapshot.docs.map(doc => {
      const data = doc.data();
      const due_date = data.due_date instanceof Timestamp ? serializeFirestoreTimestamp(data.due_date) : new Date().toISOString();
      const paid_date = data.paid_date instanceof Timestamp ? serializeFirestoreTimestamp(data.paid_date) : undefined;
      return { id: doc.id, ...data, due_date, paid_date } as Payment;
    });
    return paymentList;
}

export async function getPaymentsWithNames(): Promise<PaymentWithNames[]> {
    const [payments, animals, customers] = await Promise.all([
        getPayments(),
        getAnimals(),
        getCustomers(),
    ]);

    const animalMap = new Map(animals.map((a) => [a.id, a.name]));
    const customerMap = new Map(customers.map((c) => [c.id, c.full_name]));

    return payments.map((p) => ({
        ...p,
        animal_name: animalMap.get(p.animal_id) || 'N/A',
        customer_name: customerMap.get(p.customer_id) || 'N/A',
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
export async function getBreedingEvents(): Promise<BreedingEvent[]> {
    const eventsCol = collection(db, 'breeding_events');
    const eventSnapshot = await getDocs(eventsCol);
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


// Customers
export async function getCustomers(): Promise<Customer[]> {
    const customersCol = collection(db, 'customers');
    const customerSnapshot = await getDocs(customersCol);
    const customerList = customerSnapshot.docs.map(doc => {
      const data = doc.data();
      const created_date = data.created_date instanceof Timestamp ? serializeFirestoreTimestamp(data.created_date) : new Date().toISOString();
      return { id: doc.id, ...data, created_date } as Customer;
    });
    return customerList;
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
    const docRef = await addDoc(customersCol, {
        ...customerData,
        role: customerData.type === 'farmer' ? 'admin' : 'customer',
        created_date: serverTimestamp(),
    });
    return docRef.id;
}

export async function updateCustomer(customerId: string, customerData: Partial<Omit<Customer, 'id' | 'role'>>): Promise<void> {
    const customerRef = doc(db, 'customers', customerId);
    const dataToUpdate: any = { ...customerData };
    if (customerData.type) {
        dataToUpdate.role = customerData.type === 'farmer' ? 'admin' : 'customer';
    }
    await setDoc(customerRef, dataToUpdate, { merge: true });
}

export async function deleteCustomer(customerId: string): Promise<void> {
    const customerRef = doc(db, 'customers', customerId);
    await deleteDoc(customerRef);
}
