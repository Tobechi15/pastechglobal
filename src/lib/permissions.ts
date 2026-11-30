export const PERMISSIONS = [
  { key: "product:view", label: "View products", group: "Catalogue" },
  { key: "product:create", label: "Create products", group: "Catalogue" },
  { key: "product:edit", label: "Edit products", group: "Catalogue" },
  { key: "product:delete", label: "Delete products", group: "Catalogue" },
  { key: "product:publish", label: "Publish products", group: "Catalogue" },
  { key: "category:view", label: "View categories", group: "Categories" },
  { key: "category:create", label: "Create categories", group: "Categories" },
  { key: "category:edit", label: "Edit categories", group: "Categories" },
  { key: "category:delete", label: "Delete categories", group: "Categories" },
  { key: "category:publish", label: "Publish categories", group: "Categories" },
  { key: "enquiry:view", label: "View enquiries", group: "Enquiries" },
  { key: "enquiry:create", label: "Create enquiries", group: "Enquiries" },
  { key: "enquiry:edit", label: "Edit and update enquiries", group: "Enquiries" },
  { key: "enquiry:assign", label: "Assign enquiries to staff", group: "Enquiries" },
  { key: "enquiry:delete", label: "Delete enquiries", group: "Enquiries" },
  { key: "user:view", label: "View staff", group: "Staff & access" },
  { key: "user:create", label: "Invite staff", group: "Staff & access" },
  { key: "user:edit", label: "Edit staff and permissions", group: "Staff & access" },
  { key: "user:delete", label: "Remove staff", group: "Staff & access" },
  { key: "role:manage", label: "Manage role permissions", group: "Staff & access" },
  { key: "settings:view", label: "View settings", group: "System" },
  { key: "settings:edit", label: "Edit settings", group: "System" },
  { key: "activity:view", label: "View activity logs", group: "System" },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const ALL_PERMISSIONS = PERMISSIONS.map((p) => p.key) as PermissionKey[];

export type RoleSlug =
  | "super_admin"
  | "administrator"
  | "product_manager"
  | "sales_staff"
  | "content_editor";

export const ROLE_DEFINITIONS: Record<
  RoleSlug,
  { name: string; description: string; rank: number; permissions: PermissionKey[] }
> = {
  super_admin: {
    name: "Super Admin / Owner",
    description: "Full system access, staff management and permission customisation.",
    rank: 10,
    permissions: ALL_PERMISSIONS,
  },
  administrator: {
    name: "Administrator",
    description: "Operational management of catalogue, categories and enquiries.",
    rank: 20,
    permissions: [
      "product:view",
      "product:create",
      "product:edit",
      "product:delete",
      "product:publish",
      "category:view",
      "category:create",
      "category:edit",
      "category:delete",
      "category:publish",
      "enquiry:view",
      "enquiry:create",
      "enquiry:edit",
      "enquiry:assign",
      "enquiry:delete",
      "user:view",
      "settings:view",
      "activity:view",
    ],
  },
  product_manager: {
    name: "Product Manager",
    description: "Owns the product catalogue, imagery, specifications and categories.",
    rank: 30,
    permissions: [
      "product:view",
      "product:create",
      "product:edit",
      "product:publish",
      "category:view",
      "category:create",
      "category:edit",
      "category:publish",
      "activity:view",
    ],
  },
  sales_staff: {
    name: "Sales Staff",
    description: "Works assigned enquiries, updates statuses and adds internal notes.",
    rank: 40,
    permissions: ["product:view", "enquiry:view", "enquiry:create", "enquiry:edit", "activity:view"],
  },
  content_editor: {
    name: "Content Editor",
    description: "Maintains descriptions, imagery and catalogue content.",
    rank: 50,
    permissions: ["product:view", "product:edit", "category:view", "activity:view"],
  },
};

export function permissionLabel(key: string) {
  return PERMISSIONS.find((p) => p.key === key)?.label ?? key;
}

export function roleLabel(slug: string) {
  return ROLE_DEFINITIONS[slug as RoleSlug]?.name ?? slug;
}
