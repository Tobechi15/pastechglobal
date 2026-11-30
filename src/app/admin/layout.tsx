import type { Metadata } from "next";
import { AdminShell, type AdminNavGroup } from "@/components/admin/admin-shell";
import { requirePageUser } from "@/lib/authz";
import { hasPermission, primaryRole } from "@/lib/auth-user";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: { default: "Operations Control", template: "%s | PASTECH Global Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const newEnquiries = hasPermission(user, "enquiry:view")
    ? await prisma.enquiry.count({ where: { status: "NEW" } })
    : 0;

  const nav: AdminNavGroup[] = [
    {
      label: "Overview",
      items: [{ label: "Dashboard", href: "/admin", icon: "dashboard" as const }],
    },
    {
      label: "Catalogue",
      items: [
        ...(hasPermission(user, "product:view") ? [{ label: "Products", href: "/admin/products", icon: "products" as const }] : []),
        ...(hasPermission(user, "category:view") ? [{ label: "Categories", href: "/admin/categories", icon: "categories" as const }] : []),
      ],
    },
    {
      label: "Sales desk",
      items: hasPermission(user, "enquiry:view")
        ? [{ label: "Enquiries", href: "/admin/enquiries", icon: "enquiries" as const, count: newEnquiries }]
        : [],
    },
    {
      label: "Team & access",
      items: hasPermission(user, "user:view")
        ? [{ label: "Staff & permissions", href: "/admin/staff", icon: "staff" as const }]
        : [],
    },
    {
      label: "System",
      items: [
        ...(hasPermission(user, "activity:view") ? [{ label: "Activity log", href: "/admin/activity", icon: "activity" as const }] : []),
        ...(hasPermission(user, "settings:view") ? [{ label: "Settings", href: "/admin/settings", icon: "settings" as const }] : []),
      ],
    },
  ].filter((group) => group.items.length > 0);

  return (
    <AdminShell nav={nav} user={{ name: user.name, email: user.email, role: primaryRole(user) }}>
      {children}
    </AdminShell>
  );
}
