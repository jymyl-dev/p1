import { requireRole } from "@/lib/supabase/role";

export default async function EmployeeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): Promise<React.JSX.Element> {
  await requireRole("employee");

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-muted/40 p-4">
        <h2 className="mb-4 text-lg font-semibold">Employee</h2>
        <nav className="space-y-2 text-sm">
          <a href="/employee/dashboard" className="block rounded px-2 py-1 hover:bg-muted">
            Dashboard
          </a>
          <a href="/employee/attendance" className="block rounded px-2 py-1 hover:bg-muted">
            Attendance
          </a>
          <a href="/employee/payslips" className="block rounded px-2 py-1 hover:bg-muted">
            Payslips
          </a>
          <a href="/employee/profile" className="block rounded px-2 py-1 hover:bg-muted">
            Profile
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
