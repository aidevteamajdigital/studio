"use client";

import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

type Assumption = {
  arpa: number;
  churnMonthlyPct: number;
  cac: number;
  newCustomersPerMonth: number;
  expansionRatePct: number;
  grossMarginPct: number;
};

type ScenarioSlidersProps = {
  value: Assumption;
  onChange: (v: Assumption) => void;
};

export function ScenarioSliders({ value, onChange }: ScenarioSlidersProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Scenario Assumptions</CardTitle>
        <CardDescription>Adjust the sliders to see how changes impact your metrics in real-time.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex justify-between font-mono text-sm">
              <Label htmlFor="arpa-slider">ARPA ($)</Label>
              <span>${value.arpa}</span>
            </div>
            <Slider
              id="arpa-slider"
              min={5}
              max={1000}
              step={5}
              value={[value.arpa]}
              onValueChange={(val) => onChange({ ...value, arpa: val[0] })}
            />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between font-mono text-sm">
              <Label htmlFor="churn-slider">Monthly Churn (%)</Label>
              <span>{(value.churnMonthlyPct * 100).toFixed(1)}%</span>
            </div>
            <Slider
              id="churn-slider"
              min={0}
              max={15}
              step={0.1}
              value={[value.churnMonthlyPct * 100]}
              onValueChange={(val) => onChange({ ...value, churnMonthlyPct: val[0] / 100 })}
            />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between font-mono text-sm">
              <Label htmlFor="cac-slider">CAC ($)</Label>
              <span>${value.cac}</span>
            </div>
            <Slider
              id="cac-slider"
              min={0}
              max={2000}
              step={10}
              value={[value.cac]}
              onValueChange={(val) => onChange({ ...value, cac: val[0] })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
