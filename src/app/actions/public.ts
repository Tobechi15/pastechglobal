"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { nextEnquiryReference } from "@/lib/enquiries";
import { contactSchema, publicQuoteSchema } from "@/lib/validations";
import { logActivity } from "@/lib/activity";

export type PublicFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  reference?: string;
  errors?: Record<string, string[] | undefined>;
};


// Simple in-memory throttle per IP. A production deployment behind multiple
// instances should use a shared store (Redis/Upstash) for this counter.
const submissions = new Map<string, { count: number; first: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS = 6;

async function isThrottled() {
  try {
    const h = await headers();
    const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const now = Date.now();
    const record = submissions.get(ip);
    if (!record || now - record.first > WINDOW_MS) {
      submissions.set(ip, { count: 1, first: now });
      return false;
    }
    record.count += 1;
    return record.count > MAX_SUBMISSIONS;
  } catch {
    return false;
  }
}

function isHoneypotFilled(formData: FormData) {
  return String(formData.get("website") ?? "").trim().length > 0;
}

export async function submitQuote(
  _previous: PublicFormState,
  formData: FormData,
): Promise<PublicFormState> {
  if (isHoneypotFilled(formData)) {
    return { status: "success", reference: "RFQ-RECEIVED", message: "Your request has been received." };
  }
  if (await isThrottled()) {
    return { status: "error", message: "Too many requests from this connection. Please try again shortly." };
  }

  const raw = Object.fromEntries(formData.entries());
  const parsed = publicQuoteSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please review the highlighted fields.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    let productName = parsed.data.productName || null;
    let productId: string | null = null;
    if (parsed.data.productId) {
      const product = await prisma.product.findFirst({
        where: { id: parsed.data.productId, status: "PUBLISHED" },
        select: { id: true, name: true },
      });
      if (product) {
        productId = product.id;
        productName = product.name;
      }
    }

    const reference = await nextEnquiryReference("RFQ");
    const enquiry = await prisma.enquiry.create({
      data: {
        reference,
        type: "QUOTATION",
        fullName: parsed.data.fullName,
        company: parsed.data.company,
        email: parsed.data.email,
        phone: parsed.data.phone,
        productId,
        productName,
        quantity: parsed.data.quantity,
        deliveryPort: parsed.data.deliveryPort || null,
        message: parsed.data.message || null,
        sourcePage: parsed.data.sourcePage || "Website",
        history: { create: { status: "NEW", note: "Quotation request received from the website" } },
      },
    });

    await logActivity({
      action: "enquiry.received",
      entityType: "Enquiry",
      entityId: enquiry.id,
      summary: `Website RFQ ${reference} received from ${parsed.data.company}`,
      changes: { reference, product: productName, quantity: parsed.data.quantity },
    });

    revalidatePath("/admin/enquiries");
    revalidatePath("/admin");

    return {
      status: "success",
      reference,
      message: "Your quotation request has been logged and assigned to our operations desk.",
    };
  } catch (error) {
    console.error("[quote] submission failed", error);
    return { status: "error", message: "We could not submit your request right now. Please try again or email pastechglobaltechnicalnig@gmail.com." };
  }
}

export async function submitContact(
  _previous: PublicFormState,
  formData: FormData,
): Promise<PublicFormState> {
  if (isHoneypotFilled(formData)) {
    return { status: "success", reference: "MSG-RECEIVED", message: "Your message has been received." };
  }
  if (await isThrottled()) {
    return { status: "error", message: "Too many requests from this connection. Please try again shortly." };
  }

  const raw = Object.fromEntries(formData.entries());
  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please review the highlighted fields.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const reference = await nextEnquiryReference("MSG");
    const enquiry = await prisma.enquiry.create({
      data: {
        reference,
        type: "CONTACT",
        fullName: parsed.data.fullName,
        company: parsed.data.company,
        email: parsed.data.email,
        phone: parsed.data.phone,
        message: parsed.data.message,
        sourcePage: parsed.data.sourcePage || "Contact",
        history: { create: { status: "NEW", note: "Contact message received from the website" } },
      },
    });

    await logActivity({
      action: "enquiry.received",
      entityType: "Enquiry",
      entityId: enquiry.id,
      summary: `Contact message ${reference} received from ${parsed.data.company}`,
    });

    revalidatePath("/admin/enquiries");
    revalidatePath("/admin");

    return {
      status: "success",
      reference,
      message: "Your message has been routed to our operations desk. We reply within two business hours.",
    };
  } catch (error) {
    console.error("[contact] submission failed", error);
    return { status: "error", message: "We could not send your message right now. Please email pastechglobaltechnicalnig@gmail.com." };
  }
}
