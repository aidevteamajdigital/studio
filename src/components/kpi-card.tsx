import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type KPICardProps = {
  label: string;
  value: number | string;
  target?: string;
  explainer?: string;
  warn?: boolean;
  children?: React.ReactNode;
};

export function KPICard({ label, value, target, explainer, warn, children }: KPICardProps) {
  return (
    <Card className={cn(warn && "border-destructive/50 bg-destructive/5 text-destructive-foreground")}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
            {target && <span className="text-xs text-muted-foreground">Target: {target}</span>}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold font-headline">{value}</div>
        {explainer && <p className="text-xs text-muted-foreground mt-1">{explainer}</p>}
        {children}
      </CardContent>
    </Card>
  );
}
