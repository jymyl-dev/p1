import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { accounts, users, employees } from "@/lib/db/schema";
import { requireRole } from "@/lib/supabase/role";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SuperAdminDashboard(): Promise<React.JSX.Element> {
  await requireRole("super_admin");

  const [accountRows, userRows, employeeRows] = await Promise.all([
    db.select({ id: accounts.id }).from(accounts),
    db.select({ id: users.id }).from(users),
    db.select({ id: employees.id }).from(employees).where(eq(employees.status, "active")),
  ]);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Super Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Accounts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{accountRows.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{userRows.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Active Employees</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{employeeRows.length}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
