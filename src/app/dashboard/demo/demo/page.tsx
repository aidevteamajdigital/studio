"use client";

import { useState, useEffect, useMemo, useTransition } from "react";
import { DashboardHeader } from "@/components/dashboard-header";
import { KPICard } from "@/components/kpi-card";
import { ScenarioSliders } from "@/components/scenario-sliders";
import * as F from "@/lib/formulas";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, Area, ComposedChart, AreaChart } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrainCircuit, Loader2 } from "lucide-react";
import { compareMetricsWithIndustry, type CompareMetricsWithIndustryOutput } from "@/ai/flows/compare-metrics-with-industry";
import { Skeleton } from "@/components/ui/skeleton";

type Assumption = {
  arpa: number;
  newCustomersPerMonth: number;
  grossMarginPct: number;
  churnMonthlyPct: number;
  cac: number;
  expansionRatePct: number;
};

const initialAssumptions: Assumption = {
  arpa: 20,
  newCustomersPerMonth: 50,
  grossMarginPct: 0.85,
  churnMonthlyPct: 0.04,
  cac: 120,
  expansionRatePct: 0.01,
};

const HORIZON = 12; // months

function runSimulation(assumptions: Assumption) {
  let customers = Array(HORIZON).fill(0);
  let mrr = Array(HORIZON).fill(0);
  let newMrr = Array(HORIZON).fill(0);
  let churnMrr = Array(HORIZON).fill(0);
  let expansionMrr = Array(HORIZON).fill(0);
  let netNewMrr = Array(HORIZON).fill(0);

  let currentCustomers = Math.max(Math.round(assumptions.newCustomersPerMonth / (assumptions.churnMonthlyPct || 0.01)), 0);

  for (let t = 0; t < HORIZON; t++) {
    const acquired = assumptions.newCustomersPerMonth;
    const churnedCustomers = Math.round(currentCustomers * assumptions.churnMonthlyPct);
    
    newMrr[t] = acquired * assumptions.arpa;
    churnMrr[t] = churnedCustomers * assumptions.arpa;
    expansionMrr[t] = Math.round((currentCustomers + acquired) * assumptions.expansionRatePct * assumptions.arpa);

    netNewMrr[t] = newMrr[t] + expansionMrr[t] - churnMrr[t];
    
    mrr[t] = (t > 0 ? mrr[t-1] : (currentCustomers * assumptions.arpa)) + netNewMrr[t];
    currentCustomers = currentCustomers + acquired - churnedCustomers;
    customers[t] = currentCustomers;
  }

  const lastARR = F.arr(mrr[HORIZON - 1]);
  const ltvVal = F.ltv(assumptions.arpa, assumptions.grossMarginPct, assumptions.churnMonthlyPct);
  const ltvCac = F.ltvToCac(ltvVal, assumptions.cac);
  const payback = F.paybackMonths(assumptions.cac, assumptions.arpa, assumptions.grossMarginPct);

  const chartData = mrr.map((val, i) => ({
    month: `M${i + 1}`,
    MRR: Math.round(val),
    Customers: customers[i],
    'New MRR': Math.round(newMrr[i]),
    'Expansion MRR': Math.round(expansionMrr[i]),
    'Churned MRR': -Math.round(churnMrr[i]),
  }));
  
  return {
    chartData,
    kpis: {
      arr: lastARR,
      ltv: ltvVal,
      ltvCac: ltvCac,
      payback: payback,
    },
  };
}

const mrrChartConfig = {
  'New MRR': { label: 'New', color: 'hsl(var(--chart-2))' },
  'Expansion MRR': { label: 'Expansion', color: 'hsl(var(--chart-4))' },
  'Churned MRR': { label: 'Churn', color: 'hsl(var(--destructive))' },
} satisfies ChartConfig;

const customerChartConfig = {
  Customers: { label: 'Customers', color: 'hsl(var(--chart-1))' },
} satisfies ChartConfig;


export default function DashboardPage() {
  const [assumptions, setAssumptions] = useState<Assumption>(initialAssumptions);
  const [computedData, setComputedData] = useState<ReturnType<typeof runSimulation> | null>(null);
  
  const [industry, setIndustry] = useState("B2B SaaS");
  const [aiInsight, setAiInsight] = useState<CompareMetricsWithIndustryOutput | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const data = runSimulation(assumptions);
    setComputedData(data);
  }, [assumptions]);
  
  const handleGenerateInsights = () => {
    if (!computedData) return;

    startTransition(async () => {
      setAiInsight(null);
      const result = await compareMetricsWithIndustry({
        arr: computedData.kpis.arr,
        ltv: computedData.kpis.ltv,
        cac: assumptions.cac,
        paybackMonths: computedData.kpis.payback,
        grossMarginPct: assumptions.grossMarginPct,
        churnMonthlyPct: assumptions.churnMonthlyPct,
        industry: industry,
      });
      setAiInsight(result);
    });
  };

  if (!computedData) {
    return (
      <div className="flex-1 space-y-4 p-8 pt-6">
        <Skeleton className="h-8 w-1/4" />
        <Skeleton className="h-40 w-full" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
           <Skeleton className="h-80 w-full" />
           <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  const { kpis, chartData } = computedData;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8">
      <DashboardHeader title="Demo Project Dashboard" text="Simulate your SaaS profitability." />
      
      <ScenarioSliders value={assumptions} onChange={setAssumptions} />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard 
          label="ARR (12m)" 
          value={`$${Math.round(kpis.arr).toLocaleString()}`} 
          explainer="Annualized revenue at month 12."
        />
        <KPICard
          label="LTV/CAC Ratio"
          value={kpis.ltvCac.toFixed(2)}
          target="≥ 3.0"
          explainer="Ratio of customer lifetime value to acquisition cost."
          warn={kpis.ltvCac < 3}
        />
        <KPICard
          label="Payback Period (months)"
          value={kpis.payback.toFixed(1)}
          target="≤ 12"
          explainer="Months to recover customer acquisition cost."
          warn={kpis.payback > 12}
        />
        <KPICard
          label="Customer LTV"
          value={`$${Math.round(kpis.ltv).toLocaleString()}`}
          explainer="Total value generated by a customer."
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>MRR Growth</CardTitle>
            <CardDescription>Monthly recurring revenue breakdown over 12 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={mrrChartConfig} className="h-64 w-full">
              <BarChart accessibilityLayer data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `$${value/1000}k`}/>
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar dataKey="New MRR" stackId="a" fill="var(--color-New MRR)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expansion MRR" stackId="a" fill="var(--color-Expansion MRR)" />
                <Bar dataKey="Churned MRR" stackId="a" fill="var(--color-Churned MRR)" />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Customer Growth</CardTitle>
             <CardDescription>Total active customers over 12 months.</CardDescription>
          </CardHeader>
          <CardContent>
             <ChartContainer config={customerChartConfig} className="h-64 w-full">
              <AreaChart accessibilityLayer data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                <Area dataKey="Customers" type="natural" fill="var(--color-Customers)" fillOpacity={0.4} stroke="var(--color-Customers)" />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI-Powered Insights</CardTitle>
          <CardDescription>Compare your metrics to industry standards and get actionable advice.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-end gap-4">
             <div className="w-full sm:w-auto flex-1">
              <Label htmlFor="industry">Industry</Label>
              <Input id="industry" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g., B2B SaaS" />
            </div>
            <Button onClick={handleGenerateInsights} disabled={isPending} className="w-full sm:w-auto">
              {isPending ? <Loader2 className="animate-spin" /> : <BrainCircuit />}
              <span>{isPending ? 'Analyzing...' : 'Generate Analysis'}</span>
            </Button>
          </div>
          <div className="mt-6">
            {isPending && !aiInsight && (
              <div className="space-y-4">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-16 w-full" />
              </div>
            )}
            {aiInsight && (
               <Accordion type="single" collapsible defaultValue="comparison" className="w-full">
                <AccordionItem value="comparison">
                  <AccordionTrigger className="text-lg font-semibold">Comparison</AccordionTrigger>
                  <AccordionContent className="prose prose-sm max-w-none text-muted-foreground">
                    <p>{aiInsight.comparison}</p>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="recommendations">
                  <AccordionTrigger className="text-lg font-semibold">Recommendations</AccordionTrigger>
                  <AccordionContent className="prose prose-sm max-w-none text-muted-foreground">
                     <p>{aiInsight.recommendations}</p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
