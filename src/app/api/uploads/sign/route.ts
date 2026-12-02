import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import {
  buildUploadTicket,
  isStorageConfigured,
  type UploadFolder,
} from "@/lib/storage";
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
  if (!isStorageConfigured()) {
    return NextResponse.json(
      {
        error:
          "Neon Object Storage is not configured. Add AWS_ENDPOINT_URL_S3, AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and NEON_STORAGE_BUCKET to the environment.",
      },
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
  const folder: UploadFolder | undefined =
    requestedFolder === "categories" ? "categories" : requestedFolder === "products" ? "products" : undefined;

  try {
    const ticket = await buildUploadTicket(parsed.data.kind, folder, parsed.data.contentType);
    return NextResponse.json(ticket);
  } catch (error) {
    if (error instanceof Error && error.message === "That file type is not permitted.") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("[uploads] sign failed", error);
    return NextResponse.json({ error: "Could not authorise the upload." }, { status: 500 });
  }
}
