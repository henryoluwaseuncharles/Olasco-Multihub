import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { isAdmin } from "@/lib/auth";

export const metadata = { title: "Admin Login · Olasco Multi Hub" };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <div className="admin-login-stage">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          OLASCO <span>ADMIN</span>
        </div>
        <p className="admin-login-tag">Multi Hub office · Ogbomoso</p>
        <h1>Staff sign in</h1>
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
