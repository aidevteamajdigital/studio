import { DashboardHeader } from "@/components/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function ReportViewerPage({ params }: { params: { reportId: string } }) {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <DashboardHeader title={`Viewing Report: ${params.reportId}`} />
      <Card>
        <CardHeader>
          <CardTitle>Report Viewer</CardTitle>
          <CardDescription>
            This is a placeholder for an interactive report.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex h-96 flex-col items-center justify-center gap-4 text-center">
            <div className="rounded-full border bg-card p-4">
              <FileText className="h-12 w-12 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">
              Interactive reports and PDF exports will be available here.<br/>This feature is part of the Pro+ plan.
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
