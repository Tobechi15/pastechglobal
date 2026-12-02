import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Neon Object Storage is S3-compatible. Keys keep the existing folder layout
// so previously stored public IDs map onto the same paths.
export const STORAGE_IMAGE_PREFIX = "pastel-global/products";
export const STORAGE_CATEGORY_PREFIX = "pastel-global/categories";
export const STORAGE_DATASHEET_PREFIX = "pastel-global/datasheets";

const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
const DATASHEET_MIME_TYPES = ["application/pdf"] as const;

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

export const IMAGE_LIMITS = {
  maxBytes: 8 * 1024 * 1024,
  mimeTypes: IMAGE_MIME_TYPES,
  accept: IMAGE_MIME_TYPES.join(","),
};
export const DATASHEET_LIMITS = {
  maxBytes: 12 * 1024 * 1024,
  mimeTypes: DATASHEET_MIME_TYPES,
  accept: DATASHEET_MIME_TYPES.join(","),
};

export type UploadKind = "image" | "datasheet";
export type UploadFolder = "products" | "categories";

function endpointUrl() {
  return (process.env.AWS_ENDPOINT_URL_S3 ?? "").replace(/\/+$/, "");
}

function bucketName() {
  return process.env.NEON_STORAGE_BUCKET ?? "";
}

export function isStorageConfigured() {
  return Boolean(
    endpointUrl() &&
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      bucketName(),
  );
}

let cachedClient: S3Client | null = null;

function storageClient() {
  if (!isStorageConfigured()) {
    throw new Error(
      "Neon Object Storage is not configured. Set AWS_ENDPOINT_URL_S3, AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and NEON_STORAGE_BUCKET.",
    );
  }
  if (!cachedClient) {
    cachedClient = new S3Client({
      region: process.env.AWS_REGION,
      endpoint: endpointUrl(),
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
      // Neon only supports path-style addressing.
      forcePathStyle: true,
      // Recent AWS SDK versions embed an empty-body checksum in presigned PUT
      // URLs, which Neon rejects for real uploads.
      requestChecksumCalculation: "WHEN_REQUIRED",
    });
  }
  return cachedClient;
}

function limitsFor(kind: UploadKind) {
  return kind === "image" ? IMAGE_LIMITS : DATASHEET_LIMITS;
}

function prefixFor(kind: UploadKind, folder?: UploadFolder) {
  if (kind === "datasheet") return STORAGE_DATASHEET_PREFIX;
  return folder === "categories" ? STORAGE_CATEGORY_PREFIX : STORAGE_IMAGE_PREFIX;
}

/** Public URL for an object in the (public_read) media bucket. */
export function publicUrl(publicId: string) {
  const encodedKey = publicId
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${endpointUrl()}/${bucketName()}/${encodedKey}`;
}

export type UploadTicket = {
  uploadUrl: string;
  method: "PUT";
  bucket: string;
  publicId: string;
  url: string;
  headers: Record<string, string>;
  maxFileSize: number;
  accept: string;
};

/**
 * Issues a short-lived presigned PUT URL so the browser can upload straight to
 * Neon Object Storage. Size and type are re-checked server-side on verify.
 */
export async function buildUploadTicket(
  kind: UploadKind,
  folder: UploadFolder | undefined,
  contentType: string,
): Promise<UploadTicket> {
  if (!isStorageConfigured()) {
    throw new Error("Neon Object Storage is not configured for this environment.");
  }

  const limits = limitsFor(kind);
  const normalisedType = contentType.trim().toLowerCase().split(";")[0];
  if (!(limits.mimeTypes as readonly string[]).includes(normalisedType)) {
    throw new Error("That file type is not permitted.");
  }

  const extension = MIME_EXTENSIONS[normalisedType];
  const publicId = `${prefixFor(kind, folder)}/${Date.now()}-${randomUUID()}.${extension}`;

  const uploadUrl = await getSignedUrl(
    storageClient(),
    new PutObjectCommand({
      Bucket: bucketName(),
      Key: publicId,
      ContentType: normalisedType,
    }),
    { expiresIn: 300 },
  );

  return {
    uploadUrl,
    method: "PUT",
    bucket: bucketName(),
    publicId,
    url: publicUrl(publicId),
    headers: { "Content-Type": normalisedType },
    maxFileSize: limits.maxBytes,
    accept: limits.accept,
  };
}

export type VerifiedAsset = {
  publicId: string;
  url: string;
  secureUrl: string;
  width?: number;
  height?: number;
  bytes: number;
  format: string;
};

/** Confirms an uploaded object exists, is in our prefixes and within limits. */
export async function verifyUploadedAsset(
  publicId: string,
  kind: UploadKind,
): Promise<VerifiedAsset> {
  const allowedPrefixes =
    kind === "image"
      ? [STORAGE_IMAGE_PREFIX, STORAGE_CATEGORY_PREFIX]
      : [STORAGE_DATASHEET_PREFIX];

  if (
    publicId.startsWith("/") ||
    publicId.includes("..") ||
    !allowedPrefixes.some((prefix) => publicId.startsWith(`${prefix}/`))
  ) {
    throw new Error("The uploaded asset is outside the permitted storage folder.");
  }

  let head;
  try {
    head = await storageClient().send(
      new HeadObjectCommand({ Bucket: bucketName(), Key: publicId }),
    );
  } catch (error) {
    console.error(`[storage] failed to inspect ${publicId}`, error);
    throw new Error("The uploaded file could not be found in storage.");
  }

  const limits = limitsFor(kind);
  const bytes = Number(head.ContentLength ?? 0);
  if (!bytes || bytes > limits.maxBytes) {
    await safeDestroy(publicId);
    throw new Error("The uploaded file exceeds the permitted size.");
  }

  const contentType = String(head.ContentType ?? "").toLowerCase().split(";")[0];
  if (!(limits.mimeTypes as readonly string[]).includes(contentType)) {
    await safeDestroy(publicId);
    throw new Error("The uploaded file type is not permitted.");
  }

  const url = publicUrl(publicId);
  return {
    publicId,
    url,
    secureUrl: url,
    bytes,
    format: MIME_EXTENSIONS[contentType] ?? publicId.split(".").pop() ?? "",
  };
}

export async function safeDestroy(publicId: string | null | undefined) {
  if (!publicId) return;
  if (!isStorageConfigured()) return;
  try {
    await storageClient().send(
      new DeleteObjectCommand({ Bucket: bucketName(), Key: publicId }),
    );
  } catch (error) {
    console.error(`[storage] failed to delete ${publicId}`, error);
  }
}
