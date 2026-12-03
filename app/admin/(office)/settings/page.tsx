import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/data";

export const metadata = { title: "Settings · Olasco Admin" };

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <h1>Settings</h1>
          <p>Update business contact details and the admin PIN.</p>
        </div>
      </header>

      <SettingsForm settings={settings} />
    </div>
  );
}
