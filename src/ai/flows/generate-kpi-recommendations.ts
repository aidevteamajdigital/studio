'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating KPI recommendations based on SaaS metrics.
 *   The AI analyzes SaaS metrics to provide personalized recommendations for business strategy optimization.
 *
 * - generateKPIRecommendations - A function that takes SaaS metrics as input and returns AI-driven recommendations.
 * - GenerateKPIRecommendationsInput - The input type for the generateKPIRecommendations function.
 * - GenerateKPIRecommendationsOutput - The return type for the generateKPIRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateKPIRecommendationsInputSchema = z.object({
  arr: z.number().describe('Annual Recurring Revenue.'),
  ltv: z.number().describe('Customer Lifetime Value.'),
  cac: z.number().describe('Customer Acquisition Cost.'),
  paybackMonths: z.number().describe('Payback period in months.'),
  churnRate: z.number().describe('Monthly churn rate.'),
  grossMargin: z.number().describe('Gross margin percentage.'),
  industryBenchmarks: z.string().describe('Industry benchmarks for key SaaS metrics.'),
});
export type GenerateKPIRecommendationsInput = z.infer<
  typeof GenerateKPIRecommendationsInputSchema
>;

const GenerateKPIRecommendationsOutputSchema = z.object({
  recommendations:
    z
      .string()
      .describe(
        'AI-driven recommendations on areas to focus on to improve profitability, considering industry benchmarks.'
      ),
});
export type GenerateKPIRecommendationsOutput = z.infer<
  typeof GenerateKPIRecommendationsOutputSchema
>;

export async function generateKPIRecommendations(
  input: GenerateKPIRecommendationsInput
): Promise<GenerateKPIRecommendationsOutput> {
  return generateKPIRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateKPIRecommendationsPrompt',
  input: {schema: GenerateKPIRecommendationsInputSchema},
  output: {schema: GenerateKPIRecommendationsOutputSchema},
  prompt: `You are a SaaS business consultant providing actionable recommendations to improve profitability.

  Analyze the following SaaS metrics and provide specific, measurable, achievable, relevant, and time-bound (SMART) recommendations, taking into account the provided industry benchmarks.

  Annual Recurring Revenue (ARR): {{arr}}
  Customer Lifetime Value (LTV): {{ltv}}
  Customer Acquisition Cost (CAC): {{cac}}
  Payback Period: {{paybackMonths}} months
  Churn Rate: {{churnRate}}
  Gross Margin: {{grossMargin}}
  Industry Benchmarks: {{industryBenchmarks}}

  Focus on providing practical advice that can be implemented to drive tangible results, considering how the metrics compare to the industry benchmarks.
`,
});

const generateKPIRecommendationsFlow = ai.defineFlow(
  {
    name: 'generateKPIRecommendationsFlow',
    inputSchema: GenerateKPIRecommendationsInputSchema,
    outputSchema: GenerateKPIRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
