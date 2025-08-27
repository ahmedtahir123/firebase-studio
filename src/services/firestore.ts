import { db } from '@/lib/firebase';
import { collection, getDocs, addDoc, doc, setDoc, deleteDoc, serverTimestamp, Timestamp, query, where } from 'firebase/firestore';
import type { Animal } from '@/lib/types';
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
