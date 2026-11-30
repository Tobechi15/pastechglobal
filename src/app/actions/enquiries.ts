"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { EnquiryStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireActionPermission } from "@/lib/authz";
import { logActivity } from "@/lib/activity";
import { STATUS_LABELS } from "@/lib/site";

const statusSchema = z.object({
  enquiryId: z.string().cuid(),
  status: z.nativeEnum(EnquiryStatus),
});

function refreshEnquiry(id: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${id}`);
}

export async function updateEnquiryStatus(formData: FormData) {
  const user = await requireActionPermission("enquiry:edit");
  const parsed = statusSchema.safeParse({
    enquiryId: formData.get("enquiryId"),
    status: formData.get("status"),
  });
  if (!parsed.success) redirect("/admin/enquiries?notice=invalid");

  const enquiry = await prisma.enquiry.findUnique({
    where: { id: parsed.data.enquiryId },
    select: { reference: true, status: true },
  });
  if (!enquiry) redirect("/admin/enquiries?notice=missing");

  if (enquiry.status !== parsed.data.status) {
    await prisma.$transaction([
      prisma.enquiry.update({ where: { id: parsed.data.enquiryId }, data: { status: parsed.data.status } }),
      prisma.enquiryStatusHistory.create({
        data: {
          enquiryId: parsed.data.enquiryId,
          status: parsed.data.status,
          changedById: user.id,
          note: `Status changed from ${STATUS_LABELS[enquiry.status]} to ${STATUS_LABELS[parsed.data.status]}`,
        },
      }),
    ]);

    await logActivity({
      userId: user.id,
      action: "enquiry.status_changed",
      entityType: "Enquiry",
      entityId: parsed.data.enquiryId,
      summary: `${enquiry.reference} moved to ${STATUS_LABELS[parsed.data.status]}`,
      changes: { from: enquiry.status, to: parsed.data.status },
    });
  }

  refreshEnquiry(parsed.data.enquiryId);
  redirect(`/admin/enquiries/${parsed.data.enquiryId}?notice=status`);
}

export async function assignEnquiry(formData: FormData) {
  const user = await requireActionPermission("enquiry:assign");
  const parsed = z
    .object({
      enquiryId: z.string().cuid(),
      assignedToId: z.string().cuid().nullable().or(z.literal("").transform(() => null)),
    })
    .safeParse({
      enquiryId: formData.get("enquiryId"),
      assignedToId: formData.get("assignedToId") ?? "",
    });

  if (!parsed.success) redirect("/admin/enquiries?notice=invalid");

  const enquiry = await prisma.enquiry.findUnique({
    where: { id: parsed.data.enquiryId },
    select: { reference: true, assignedToId: true },
  });
  if (!enquiry) redirect("/admin/enquiries?notice=missing");

  let assigneeName = "Unassigned";
  if (parsed.data.assignedToId) {
    const assignee = await prisma.user.findFirst({
      where: { id: parsed.data.assignedToId, isActive: true },
      select: { name: true },
    });
    if (!assignee) redirect(`/admin/enquiries/${parsed.data.enquiryId}?notice=invalid-assignee`);
    assigneeName = assignee.name;
  }

  await prisma.$transaction([
    prisma.enquiryAssignment.updateMany({
      where: { enquiryId: parsed.data.enquiryId, unassignedAt: null },
      data: { unassignedAt: new Date() },
    }),
    prisma.enquiry.update({
      where: { id: parsed.data.enquiryId },
      data: { assignedToId: parsed.data.assignedToId },
    }),
    ...(parsed.data.assignedToId
      ? [
          prisma.enquiryAssignment.create({
            data: {
              enquiryId: parsed.data.enquiryId,
              userId: parsed.data.assignedToId,
              assignedById: user.id,
            },
          }),
        ]
      : []),
  ]);

  await logActivity({
    userId: user.id,
    action: parsed.data.assignedToId ? "enquiry.assigned" : "enquiry.unassigned",
    entityType: "Enquiry",
    entityId: parsed.data.enquiryId,
    summary: `${enquiry.reference} ${parsed.data.assignedToId ? `assigned to ${assigneeName}` : "returned to the unassigned queue"}`,
    changes: { from: enquiry.assignedToId, to: parsed.data.assignedToId },
  });

  refreshEnquiry(parsed.data.enquiryId);
  redirect(`/admin/enquiries/${parsed.data.enquiryId}?notice=assigned`);
}

export type NoteState = { status: "idle" | "success" | "error"; message?: string };


export async function addEnquiryNote(_previous: NoteState, formData: FormData): Promise<NoteState> {
  const user = await requireActionPermission("enquiry:edit");
  const parsed = z
    .object({
      enquiryId: z.string().cuid(),
      body: z.string().trim().min(2, "Write a note before saving.").max(4000),
    })
    .safeParse({
      enquiryId: formData.get("enquiryId"),
      body: formData.get("body"),
    });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "The note could not be saved." };
  }

  try {
    const enquiry = await prisma.enquiry.findUnique({ where: { id: parsed.data.enquiryId }, select: { reference: true } });
    if (!enquiry) return { status: "error", message: "This enquiry no longer exists." };

    await prisma.enquiryNote.create({
      data: { enquiryId: parsed.data.enquiryId, authorId: user.id, body: parsed.data.body, isInternal: true },
    });
    await logActivity({
      userId: user.id,
      action: "enquiry.note_added",
      entityType: "Enquiry",
      entityId: parsed.data.enquiryId,
      summary: `Internal note added to ${enquiry.reference}`,
    });
    refreshEnquiry(parsed.data.enquiryId);
    return { status: "success", message: "Note added to the enquiry record." };
  } catch (error) {
    console.error("[enquiries] note failed", error);
    return { status: "error", message: "The note could not be saved. Please try again." };
  }
}
