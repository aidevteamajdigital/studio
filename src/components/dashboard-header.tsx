import { ReactNode } from "react";

type DashboardHeaderProps = {
  title: string;
  text?: string;
  children?: ReactNode;
};

export function DashboardHeader({ title, text, children }: DashboardHeaderProps) {
  return (
    <div className="flex items-start justify-between">
      <div className="grid gap-1">
        <h1 className="font-bold text-2xl md:text-3xl font-headline">{title}</h1>
        {text && <p className="text-lg text-muted-foreground">{text}</p>}
      </div>
      {children}
    </div>
  );
}
