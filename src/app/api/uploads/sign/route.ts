import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { buildUploadSignature, CLOUDINARY_CATEGORY_FOLDER, CLOUDINARY_IMAGE_FOLDER, isCloudinaryConfigured } from "@/lib/cloudinary";
import { signUploadSchema } from "@/lib/validations";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const allowed =
    hasPermission(user, "product:create") ||
    hasPermission(user, "product:edit") ||
    hasPermission(user, "category:edit") ||
    hasPermission(user, "category:create");
  if (!allowed) return NextResponse.json({ error: "You do not have permission to upload assets." }, { status: 403 });
  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary is not configured. Add cloud name, API key and secret to the environment." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const parsed = signUploadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });

  const requestedFolder = (body as { folder?: unknown }).folder;
  const folder =
    requestedFolder === "categories"
      ? CLOUDINARY_CATEGORY_FOLDER
      : requestedFolder === "products"
        ? CLOUDINARY_IMAGE_FOLDER
        : undefined;

  try {
    const signature = buildUploadSignature(parsed.data.kind, folder);
    return NextResponse.json(signature);
  } catch (error) {
    console.error("[uploads] sign failed", error);
    return NextResponse.json({ error: "Could not authorise the upload." }, { status: 500 });
  }
}
