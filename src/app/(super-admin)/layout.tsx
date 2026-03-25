import { requireRole } from "@/lib/supabase/role";

export default async function SuperAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): Promise<React.JSX.Element> {
  await requireRole("super_admin");

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-muted/40 p-4">
        <h2 className="mb-4 text-lg font-semibold">Super Admin</h2>
        <nav className="space-y-2 text-sm">
          <a href="/super-admin/dashboard" className="block rounded px-2 py-1 hover:bg-muted">
            Dashboard
          </a>
          <a href="/super-admin/accounts" className="block rounded px-2 py-1 hover:bg-muted">
            Accounts
          </a>
          <a href="/super-admin/users" className="block rounded px-2 py-1 hover:bg-muted">
            Users
          </a>
          <a href="/super-admin/settings" className="block rounded px-2 py-1 hover:bg-muted">
            Settings
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
