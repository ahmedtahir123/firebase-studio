'use server';

import { estimateAnimalValue } from '@/ai/flows/animal-valuation';
import type { EstimateAnimalValueInput } from '@/ai/flows/animal-valuation';
import { addAnimal, updateAnimal as updateAnimalInDb, deleteAnimal as deleteAnimalFromDb, addExpense, getExpenses, updateExpense, deleteExpense as deleteExpenseFromDb } from '@/services/firestore';
import type { Animal, Expense } from '@/lib/types';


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
        const docId = await addAnimal(animalData);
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
        await updateExpense(expenseId, expenseData);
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
