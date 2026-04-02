import Image from "next/image";
import { LayoutDashboardIcon, ClipboardListIcon, ReceiptIcon, UserIcon } from "lucide-react";
import { requireRole } from "@/lib/supabase/role";
import { UserMenu } from "@/components/user-menu";

export default async function EmployeeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): Promise<React.JSX.Element> {
  const user = await requireRole("employee");

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-muted/40 p-4">
        <a href="/employee/dashboard" className="mb-4 flex justify-center border-b pb-4">
          <Image src="/savvyjet-logo.png" alt="SavvyJets" width={120} height={120} />
        </a>
        <nav className="space-y-2 text-sm">
          <a href="/employee/dashboard" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <LayoutDashboardIcon className="size-4" /> Dashboard
          </a>
          <a href="/employee/attendance" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <ClipboardListIcon className="size-4" /> Attendance
          </a>
          <a href="/employee/payslips" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <ReceiptIcon className="size-4" /> Payslips
          </a>
          <a href="/employee/profile" className="flex items-center gap-2 rounded px-2 py-1 hover:bg-muted">
            <UserIcon className="size-4" /> Profile
          </a>
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-end border-b px-6">
          <UserMenu email={user.email} settingsHref="/employee/profile" />
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
