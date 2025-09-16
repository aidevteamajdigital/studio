'use server';

/**
 * @fileOverview An AI agent that explains underperforming SaaS metrics and their impact on business health.
 *
 * - explainMetricInsights - A function that provides insights into why certain metrics are underperforming and how they affect overall business health.
 * - ExplainMetricInsightsInput - The input type for the explainMetricInsights function.
 * - ExplainMetricInsightsOutput - The return type for the explainMetricInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainMetricInsightsInputSchema = z.object({
  arr: z.number().describe('Annual Recurring Revenue.'),
  ltv: z.number().describe('Customer Lifetime Value.'),
  cac: z.number().describe('Customer Acquisition Cost.'),
  paybackMonths: z.number().describe('Payback period in months.'),
  grossMarginPct: z.number().describe('Gross Margin Percentage'),
  churnMonthlyPct: z.number().describe('Monthly Churn Percentage'),
});
export type ExplainMetricInsightsInput = z.infer<typeof ExplainMetricInsightsInputSchema>;

const ExplainMetricInsightsOutputSchema = z.object({
  explanation: z.string().describe('An explanation of why certain metrics are underperforming and how they impact overall business health.'),
  suggestions: z.string().describe('Suggestions on how to improve the underperforming metrics.'),
});
export type ExplainMetricInsightsOutput = z.infer<typeof ExplainMetricInsightsOutputSchema>;

export async function explainMetricInsights(input: ExplainMetricInsightsInput): Promise<ExplainMetricInsightsOutput> {
  return explainMetricInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainMetricInsightsPrompt',
  input: {schema: ExplainMetricInsightsInputSchema},
  output: {schema: ExplainMetricInsightsOutputSchema},
  prompt: `You are an expert SaaS business consultant.

You will receive key SaaS metrics and your job is to explain any that are underperforming and how they impact the overall business health.

Also provide clear and actionable suggestions on how to improve these metrics.

Here are the metrics:

Annual Recurring Revenue (ARR): {{{arr}}}
Customer Lifetime Value (LTV): {{{ltv}}}
Customer Acquisition Cost (CAC): {{{cac}}}
Payback Period (Months): {{{paybackMonths}}}
Gross Margin Percentage: {{{grossMarginPct}}}
Monthly Churn Percentage: {{{churnMonthlyPct}}}

Focus on providing insights related to LTV/CAC, Payback period, and Churn rate, comparing to industry standards, and suggest concrete steps to improve them.
`,
});

const explainMetricInsightsFlow = ai.defineFlow(
  {
    name: 'explainMetricInsightsFlow',
    inputSchema: ExplainMetricInsightsInputSchema,
    outputSchema: ExplainMetricInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
