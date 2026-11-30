import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { getCompanySettings } from "@/lib/site";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getCompanySettings();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader phone={settings.phone} email={settings.email} emergencyPhone={settings.emergencyPhone} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
    </div>
  );
}
