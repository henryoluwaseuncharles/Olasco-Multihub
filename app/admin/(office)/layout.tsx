import { AdminIdleLock } from "@/components/admin/AdminIdleLock";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AutoRefresh } from "@/components/AutoRefresh";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Admin Office · Olasco Multi Hub" };

export default async function AdminOfficeLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="admin-shell">
      <AdminSidebar />
      <main className="admin-main">
        <AdminIdleLock />
        <AutoRefresh interval={10000} />
        {children}
      </main>
    </div>
  );
}
