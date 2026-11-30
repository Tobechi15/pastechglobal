"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireActionPermission } from "@/lib/authz";
import { settingsSchema } from "@/lib/validations";
import { logActivity } from "@/lib/activity";

export type SettingsFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string[] | undefined>;
};


export async function saveSettings(_previous: SettingsFormState, formData: FormData): Promise<SettingsFormState> {
  const user = await requireActionPermission("settings:edit");

  const parsed = settingsSchema.safeParse({
    companyName: formData.get("companyName"),
    tagline: formData.get("tagline") || null,
    email: formData.get("email"),
    phone: formData.get("phone"),
    emergencyPhone: formData.get("emergencyPhone") || null,
    address: formData.get("address") || null,
    city: formData.get("city") || null,
    country: formData.get("country") || null,
    linkedin: formData.get("linkedin") || null,
    twitter: formData.get("twitter") || null,
    about: formData.get("about") || null,
    mission: formData.get("mission") || null,
    vision: formData.get("vision") || null,
  });

  if (!parsed.success) {
    return { status: "error", message: "Please review the highlighted fields.", errors: parsed.error.flatten().fieldErrors };
  }

  const data = parsed.data;

  try {
    await prisma.companySettings.upsert({
      where: { id: "singleton" },
      create: {
        id: "singleton",
        companyName: data.companyName,
        tagline: data.tagline || "",
        email: data.email,
        phone: data.phone,
        emergencyPhone: data.emergencyPhone || null,
        address: data.address || null,
        city: data.city || null,
        country: data.country || null,
        linkedin: data.linkedin || null,
        twitter: data.twitter || null,
        about: data.about || null,
        mission: data.mission || null,
        vision: data.vision || null,
      },
      update: {
        companyName: data.companyName,
        tagline: data.tagline || "",
        email: data.email,
        phone: data.phone,
        emergencyPhone: data.emergencyPhone || null,
        address: data.address || null,
        city: data.city || null,
        country: data.country || null,
        linkedin: data.linkedin || null,
        twitter: data.twitter || null,
        about: data.about || null,
        mission: data.mission || null,
        vision: data.vision || null,
      },
    });
  } catch (error) {
    console.error("[settings] save failed", error);
    return { status: "error", message: "Settings could not be saved." };
  }

  await logActivity({
    userId: user.id,
    action: "settings.updated",
    entityType: "CompanySettings",
    entityId: "singleton",
    summary: "Updated company settings",
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}
