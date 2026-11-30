import { prisma } from "@/lib/prisma";

/**
 * Generates the next human-readable enquiry reference, retrying on the rare
 * collision. Uses the database unique constraint as the source of truth.
 */
export async function nextEnquiryReference(type: "RFQ" | "MSG" = "RFQ") {
  const year = new Date().getUTCFullYear();
  const prefix = `${type}-${year}-`;

  const existingReferences = await prisma.enquiry.findMany({
    where: { reference: { startsWith: prefix } },
    select: { reference: true },
  });
  const highest = existingReferences.reduce((max, record) => {
    const numeric = Number.parseInt(record.reference.slice(prefix.length), 10);
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 0);

  for (let attempt = 1; attempt <= 6; attempt += 1) {
    const reference = `${prefix}${String(highest + attempt).padStart(4, "0")}`;
    const exists = await prisma.enquiry.findUnique({ where: { reference }, select: { id: true } });
    if (!exists) return reference;
  }

  return `${prefix}${Date.now().toString().slice(-6)}`;
}
