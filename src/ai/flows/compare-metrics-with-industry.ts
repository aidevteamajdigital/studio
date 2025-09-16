'use server';

/**
 * @fileOverview An AI agent that compares a SaaS business's metrics to industry standards and identifies areas for improvement.
 *
 * - compareMetricsWithIndustry - A function that provides a comparison of the provided metrics against industry benchmarks, highlighting strengths and weaknesses, and suggesting improvements.
 * - CompareMetricsWithIndustryInput - The input type for the compareMetricsWithIndustry function.
 * - CompareMetricsWithIndustryOutput - The return type for the compareMetricsWithIndustry function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CompareMetricsWithIndustryInputSchema = z.object({
  arr: z.number().describe('Annual Recurring Revenue.'),
  ltv: z.number().describe('Customer Lifetime Value.'),
  cac: z.number().describe('Customer Acquisition Cost.'),
  paybackMonths: z.number().describe('Payback period in months.'),
  grossMarginPct: z.number().describe('Gross Margin Percentage'),
  churnMonthlyPct: z.number().describe('Monthly Churn Percentage'),
  industry: z.string().describe('The industry to compare the metrics against.'),
});
export type CompareMetricsWithIndustryInput = z.infer<typeof CompareMetricsWithIndustryInputSchema>;

const CompareMetricsWithIndustryOutputSchema = z.object({
  comparison: z.string().describe('A detailed comparison of the provided metrics against industry benchmarks, highlighting strengths and weaknesses.'),
  recommendations: z.string().describe('Specific and actionable recommendations on how to improve the metrics based on the industry comparison.'),
});
export type CompareMetricsWithIndustryOutput = z.infer<typeof CompareMetricsWithIndustryOutputSchema>;

export async function compareMetricsWithIndustry(input: CompareMetricsWithIndustryInput): Promise<CompareMetricsWithIndustryOutput> {
  return compareMetricsWithIndustryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'compareMetricsWithIndustryPrompt',
  input: {schema: CompareMetricsWithIndustryInputSchema},
  output: {schema: CompareMetricsWithIndustryOutputSchema},
  prompt: `You are an expert SaaS business consultant.

You will receive key SaaS metrics and the industry the business operates in. Your job is to compare these metrics against industry standards, identify strengths and weaknesses, and provide actionable recommendations for improvement.

Here are the metrics:

Annual Recurring Revenue (ARR): {{{arr}}}
Customer Lifetime Value (LTV): {{{ltv}}}
Customer Acquisition Cost (CAC): {{{cac}}}
Payback Period (Months): {{{paybackMonths}}}
Gross Margin Percentage: {{{grossMarginPct}}}
Monthly Churn Percentage: {{{churnMonthlyPct}}}
Industry: {{{industry}}}

Focus on providing insights related to LTV/CAC, Payback period, and Churn rate, comparing to industry standards for the specified industry, and suggest concrete steps to improve them. Provide specific, measurable, achievable, relevant, and time-bound (SMART) recommendations.
`,
});

const compareMetricsWithIndustryFlow = ai.defineFlow(
  {
    name: 'compareMetricsWithIndustryFlow',
    inputSchema: CompareMetricsWithIndustryInputSchema,
    outputSchema: CompareMetricsWithIndustryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
