import Image from "next/image";
import {
  LayoutDashboardIcon,
  UsersIcon,
  CalendarIcon,
  ClipboardListIcon,
  BanknoteIcon,
  HandCoinsIcon,
  FileBarChartIcon,
} from "lucide-react";
import { requireRole } from "@/lib/supabase/role";
import { UserMenu } from "@/components/user-menu";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): Promise<React.JSX.Element> {
  const user = await requireRole("admin");

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-muted/40 p-4">
        <a href="/admin/dashboard" className="mb-4 flex justify-center border-b pb-4">
          <Image src="/savvyjet-logo.png" alt="SavvyJets" width={120} height={120} />
        </a>
        <nav className="space-y-2 text-sm">
          <a href="/admin/dashboard" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <LayoutDashboardIcon className="size-4" /> Dashboard
          </a>
          <a href="/admin/employees" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <UsersIcon className="size-4" /> Employees
          </a>
          <a href="/admin/holidays" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <CalendarIcon className="size-4" /> Holidays
          </a>
          <a href="/admin/attendance" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <ClipboardListIcon className="size-4" /> Attendance
          </a>
          <a href="/admin/payroll" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <BanknoteIcon className="size-4" /> Payroll
          </a>
          <a href="/admin/loans" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <HandCoinsIcon className="size-4" /> Loans
          </a>
          <a href="/admin/reports" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <FileBarChartIcon className="size-4" /> Reports
          </a>
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-end border-b px-6">
          <UserMenu email={user.email} settingsHref="/admin/settings" />
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
