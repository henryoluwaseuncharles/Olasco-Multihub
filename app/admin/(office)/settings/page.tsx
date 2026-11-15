import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/data";

export const metadata = { title: "Pricing & Settings · Olasco Admin" };

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <h1>Pricing &amp; Settings</h1>
          <p>Changes apply to the customer app immediately — no developer needed.</p>
        </div>
      </header>

      <SettingsForm settings={settings} />
    </div>
  );
}
