import { db } from '@/lib/firebase';
import { collection, getDocs, addDoc, doc, setDoc, deleteDoc, serverTimestamp, Timestamp, query, where } from 'firebase/firestore';
import type { Animal, Expense, Payment } from '@/lib/types';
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
    } else if (paymentData.paid_date === null) {
        dataToUpdate.paid_date = null;
    }
    await setDoc(paymentRef, dataToUpdate, { merge: true });
}

export async function deletePayment(paymentId: string): Promise<void> {
    const paymentRef = doc(db, 'payments', paymentId);
    await deleteDoc(paymentRef);
}
