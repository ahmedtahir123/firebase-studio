'use server';

import { estimateAnimalValue } from '@/ai/flows/animal-valuation';
import type { EstimateAnimalValueInput } from '@/ai/flows/animal-valuation';

export async function getAnimalValuation(input: EstimateAnimalValueInput) {
  try {
    const result = await estimateAnimalValue(input);
    return result;
  } catch (error) {
    console.error('Error getting animal valuation:', error);
    throw new Error('Failed to get AI valuation.');
  }
}
