import { eq, and, or, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { payrollEntries, payrollPeriods, employeeLoans, users } from "@/lib/db/schema";
import { requireRole } from "@/lib/supabase/role";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

function peso(value: string | null): string {
  const n = parseFloat(value ?? "0");
  return n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function EmployeeDashboard(): Promise<React.JSX.Element> {
  const authUser = await requireRole("employee");

  // Get employeeId from users table
  const [userData] = await db
    .select({ employeeId: users.employeeId })
    .from(users)
    .where(eq(users.id, authUser.id));

  const employeeId = userData?.employeeId;

  if (!employeeId) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold">Employee Dashboard</h1>
        <p className="text-muted-foreground">Your account is not linked to an employee profile.</p>
      </div>
    );
  }

  const [latestPayslip, activeLoansRows] = await Promise.all([
    db
      .select({
        entry: payrollEntries,
        startDate: payrollPeriods.startDate,
        endDate: payrollPeriods.endDate,
      })
      .from(payrollEntries)
      .innerJoin(payrollPeriods, eq(payrollEntries.payrollPeriodId, payrollPeriods.id))
      .where(
        and(
          eq(payrollEntries.employeeId, employeeId),
          or(eq(payrollPeriods.status, "approved"), eq(payrollPeriods.status, "paid")),
        ),
      )
      .orderBy(desc(payrollPeriods.startDate))
      .limit(1),
    db
      .select()
      .from(employeeLoans)
      .where(and(eq(employeeLoans.employeeId, employeeId), eq(employeeLoans.status, "active"))),
  ]);

  const payslip = latestPayslip[0];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Employee Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Latest Payslip</CardTitle>
          </CardHeader>
          <CardContent>
            {payslip ? (
              <Link href={`/employee/payslips/${payslip.entry.id}`} className="block space-y-1 hover:underline">
                <p className="text-sm text-muted-foreground">
                  {formatDate(payslip.startDate)} &ndash; {formatDate(payslip.endDate)}
                </p>
                <p className="text-2xl font-bold">{peso(payslip.entry.netPay)}</p>
                <p className="text-xs text-muted-foreground">Net Pay</p>
              </Link>
            ) : (
              <p className="text-sm text-muted-foreground">No payslips yet.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
          </CardHeader>
          <CardContent>
            {activeLoansRows.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active loans.</p>
            ) : (
              <div className="space-y-2">
                {activeLoansRows.map((loan) => (
                  <div key={loan.id} className="flex justify-between text-sm">
                    <span className="capitalize">{loan.loanType.replace(/_/g, " ")}</span>
                    <span className="font-medium">{peso(loan.remainingBalance)}</span>
                  </div>
                ))}
                <p className="text-xs text-muted-foreground pt-1">
                  Total: {peso(
                    activeLoansRows
                      .reduce((sum, l) => sum + parseFloat(l.remainingBalance), 0)
                      .toString(),
                  )}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
