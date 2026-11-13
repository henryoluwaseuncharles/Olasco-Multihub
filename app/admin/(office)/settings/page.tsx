import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/data";

export const metadata = { title: "Pricing & Settings · Olasco Admin" };

export default function AdminSettingsPage() {
  const settings = getSettings();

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
