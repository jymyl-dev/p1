import { eq, and, desc, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { employees, payrollPeriods, employeeLoans } from "@/lib/db/schema";
import { requireRole } from "@/lib/supabase/role";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default async function AdminDashboard(): Promise<React.JSX.Element> {
  const user = await requireRole("admin");
  const accountId = user.accountId!;

  const [activeEmps, recentPeriods, activeLoans] = await Promise.all([
    db
      .select({ id: employees.id })
      .from(employees)
      .where(and(eq(employees.accountId, accountId), eq(employees.status, "active"))),
    db
      .select()
      .from(payrollPeriods)
      .where(eq(payrollPeriods.accountId, accountId))
      .orderBy(desc(payrollPeriods.startDate))
      .limit(5),
    db
      .select({ id: employeeLoans.id })
      .from(employeeLoans)
      .where(and(eq(employeeLoans.accountId, accountId), eq(employeeLoans.status, "active"))),
  ]);

  const pendingApprovals = recentPeriods.filter((p) => p.status === "review").length;

  const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline"> = {
    draft: "outline",
    computing: "secondary",
    review: "secondary",
    approved: "default",
    paid: "default",
  };

  function formatDate(dateStr: string): string {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-PH", {
      month: "short",
      day: "numeric",
    });
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Admin Dashboard</h1>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Active Employees</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{activeEmps.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{pendingApprovals}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{activeLoans.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Recent Payroll Periods</CardTitle>
        </CardHeader>
        <CardContent>
          {recentPeriods.length === 0 ? (
            <p className="text-sm text-muted-foreground">No payroll periods yet.</p>
          ) : (
            <div className="space-y-2">
              {recentPeriods.map((period) => (
                <Link
                  key={period.id}
                  href={`/admin/payroll/${period.id}`}
                  className="flex items-center justify-between rounded-md border px-3 py-2 text-sm hover:bg-muted/50"
                >
                  <span>
                    {formatDate(period.startDate)} &ndash; {formatDate(period.endDate)}
                  </span>
                  <Badge variant={STATUS_VARIANT[period.status] ?? "outline"}>
                    {period.status}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
