import { DashboardHeader } from "@/components/dashboard-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileUp, Database, Cloud } from "lucide-react";

export default function ImportsPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <DashboardHeader title="Import Data" />
      <Card>
        <CardHeader>
          <CardTitle>Connect Your Data Sources</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-6 text-muted-foreground">
            Import existing data to build more accurate models. Connect CSV files or integrate directly with Stripe and HubSpot (Pro+ plans).
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="flex flex-col">
              <CardHeader className="flex-1">
                <FileUp className="mb-2 h-8 w-8 text-primary" />
                <CardTitle>CSV Import</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 flex-1 text-sm text-muted-foreground">Upload customer data, subscriptions, or financials from a CSV file.</p>
                <Button className="w-full" disabled>Available on Pro Plan</Button>
              </CardContent>
            </Card>
            <Card className="flex flex-col">
              <CardHeader className="flex-1">
                 <svg className="mb-2 h-8 w-8 text-primary" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M112 32H16C13.7909 32 12 33.7909 12 36V92C12 94.2091 13.7909 96 16 96H112C114.209 96 116 94.2091 116 92V36C116 33.7909 114.209 32 112 32Z" fill="#635BFF" /><path d="M59.2001 82.2V45.8H45.8001V82.2H59.2001ZM82.2001 82.2V45.8H68.8001V82.2H82.2001Z" fill="white" /><path d="M102 64C102 56.268 95.732 50 88 50H39.5C34.2533 50 30 54.2533 30 59.5V68.5C30 73.7467 34.2533 78 39.5 78H88C95.732 78 102 71.732 102 64Z" fill="#00D4FF" /></svg>
                <CardTitle>Stripe Connect</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 flex-1 text-sm text-muted-foreground">Sync your Stripe account to automatically import revenue and customer data.</p>
                <Button className="w-full" disabled>Available on Studio Plan</Button>
              </CardContent>
            </Card>
            <Card className="flex flex-col">
              <CardHeader className="flex-1">
                <svg className="mb-2 h-8 w-8 text-primary" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12C0 5.37258 5.37258 0 12 0Z" fill="#FF7A59"/><path d="M17.4727 7.35183L12.5516 12.2709L17.4727 17.19L16.6477 18L10.8996 12.2709L16.6477 6.54181L17.4727 7.35183ZM6 17.19L10.9211 12.2709L6 7.35183L6.825 6.54181L12.5731 12.2709L6.825 18L6 17.19Z" fill="white"/></svg>
                <CardTitle>HubSpot Connect</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 flex-1 text-sm text-muted-foreground">Pull in leads and customer lifecycle data from HubSpot.</p>
                <Button className="w-full" disabled>Available on Studio Plan</Button>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
