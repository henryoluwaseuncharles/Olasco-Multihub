import { AdminIdleLock } from "@/components/admin/AdminIdleLock";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Admin Office", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminOfficeLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="admin-shell">
      <AdminSidebar />
      <main className="admin-main">
        <AdminIdleLock />
        {children}
      </main>
    </div>
  );
}
