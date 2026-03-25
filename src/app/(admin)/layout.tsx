import { requireRole } from "@/lib/supabase/role";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): Promise<React.JSX.Element> {
  await requireRole("admin");

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-muted/40 p-4">
        <h2 className="mb-4 text-lg font-semibold">Admin</h2>
        <nav className="space-y-2 text-sm">
          <a href="/admin/dashboard" className="block rounded px-2 py-1 hover:bg-muted">
            Dashboard
          </a>
          <a href="/admin/employees" className="block rounded px-2 py-1 hover:bg-muted">
            Employees
          </a>
          <a href="/admin/holidays" className="block rounded px-2 py-1 hover:bg-muted">
            Holidays
          </a>
          <a href="/admin/attendance" className="block rounded px-2 py-1 hover:bg-muted">
            Attendance
          </a>
          <a href="/admin/payroll" className="block rounded px-2 py-1 hover:bg-muted">
            Payroll
          </a>
          <a href="/admin/loans" className="block rounded px-2 py-1 hover:bg-muted">
            Loans
          </a>
          <a href="/admin/reports" className="block rounded px-2 py-1 hover:bg-muted">
            Reports
          </a>
          <a href="/admin/settings" className="block rounded px-2 py-1 hover:bg-muted">
            Settings
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
