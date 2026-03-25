import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function EmployeeDashboard(): React.JSX.Element {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Employee Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Latest Payslip</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">No payslips yet.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">No active loans.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
