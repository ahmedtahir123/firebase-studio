'use server';
/**
 * @fileOverview An AI agent to estimate the value of an animal.
 *
 * - estimateAnimalValue - A function that estimates the animal value.
 * - EstimateAnimalValueInput - The input type for the estimateAnimalValue function.
 * - EstimateAnimalValueOutput - The return type for the estimateAnimalValue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EstimateAnimalValueInputSchema = z.object({
  breed: z.string().describe('The breed of the animal.'),
  weight: z.number().describe('The weight of the animal in kg.'),
  ageMonths: z.number().describe('The age of the animal in months.'),
});
export type EstimateAnimalValueInput = z.infer<typeof EstimateAnimalValueInputSchema>;

const EstimateAnimalValueOutputSchema = z.object({
  estimatedValue: z.number().describe('The estimated market value of the animal in PKR.'),
  reasoning: z.string().describe('The reasoning behind the estimated value.'),
});
export type EstimateAnimalValueOutput = z.infer<typeof EstimateAnimalValueOutputSchema>;

export async function estimateAnimalValue(input: EstimateAnimalValueInput): Promise<EstimateAnimalValueOutput> {
  return estimateAnimalValueFlow(input);
}

const prompt = ai.definePrompt({
  name: 'estimateAnimalValuePrompt',
  input: {schema: EstimateAnimalValueInputSchema},
  output: {schema: EstimateAnimalValueOutputSchema},
  prompt: `You are an expert livestock appraiser in Pakistan. Based on the breed, weight, and age of the animal, estimate its current market value in PKR.

  Make a reasoned judgement, taking into account that you are in Pakistan, and that this application is designed for use in the leadup to the Eid-ul-Adha holiday.

  Breed: {{{breed}}}
  Weight: {{{weight}}} kg
  Age: {{{ageMonths}}} months

  Respond with the estimated value and a brief explanation of your reasoning.
  `,
});

const estimateAnimalValueFlow = ai.defineFlow(
  {
    name: 'estimateAnimalValueFlow',
    inputSchema: EstimateAnimalValueInputSchema,
    outputSchema: EstimateAnimalValueOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
