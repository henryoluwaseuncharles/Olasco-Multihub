import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/Icon";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { isAdmin } from "@/lib/auth";

export const metadata = { title: "Admin Login", robots: { index: false, follow: false } };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ locked?: string }>;
}) {
  if (await isAdmin()) redirect("/admin");
  const { locked } = await searchParams;

  return (
    <div className="admin-login-stage">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          OLASCO <span>ADMIN</span>
        </div>
        <p className="admin-login-tag">Multi Hub office · Ogbomoso</p>
        <h1>Staff sign in</h1>
        {locked === "1" ? (
          <div className="admin-lock-notice" role="alert">
            <Icon name="shield" size={16} /> Admin locked — enter your PIN to verify and continue.
          </div>
        ) : null}
        <p className="admin-login-copy">
          Manage orders, vendors, menus, the appliance catalogue and settings from one place.
        </p>
        <AdminLoginForm />
        <Link href="/" className="admin-login-back">
          <span>←</span> Back to customer app
        </Link>
      </div>
    </div>
  );
}
