import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { getCompanySettings } from "@/lib/site";
import { SettingsForm } from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requirePagePermission("settings:view");
  const { saved } = await searchParams;
  const settings = await getCompanySettings();

  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">System · configuration</p>
        <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-navy-900">Company settings</h1>
        <p className="mt-1 text-[11.5px] text-ink-muted">Contact details and public copy shared across the website and automated confirmations.</p>
      </div>

      <SettingsForm
        initial={{
          companyName: settings.companyName,
          tagline: settings.tagline,
          email: settings.email,
          phone: settings.phone,
          emergencyPhone: settings.emergencyPhone,
          address: settings.address,
          city: settings.city,
          country: settings.country,
          linkedin: settings.linkedin,
          twitter: settings.twitter,
          about: settings.about,
          mission: settings.mission,
          vision: settings.vision,
        }}
        canEdit={hasPermission(user, "settings:edit")}
        saved={saved === "1"}
      />
    </div>
  );
}
