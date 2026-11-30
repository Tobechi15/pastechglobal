import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { verifyUploadedAsset } from "@/lib/cloudinary";

export const runtime = "nodejs";

const bodySchema = z.object({
  publicId: z.string().min(3).max(500),
  kind: z.enum(["image", "datasheet"]),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const allowed =
    hasPermission(user, "product:create") ||
    hasPermission(user, "product:edit") ||
    hasPermission(user, "category:edit") ||
    hasPermission(user, "category:create");
  if (!allowed) return NextResponse.json({ error: "You do not have permission to verify assets." }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  try {
    const asset = await verifyUploadedAsset(parsed.data.publicId, parsed.data.kind);
    return NextResponse.json(asset);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Asset verification failed." },
      { status: 400 },
    );
  }
}
