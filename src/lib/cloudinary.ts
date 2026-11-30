import { v2 as cloudinary } from "cloudinary";

export const CLOUDINARY_IMAGE_FOLDER = "pastel-global/products";
export const CLOUDINARY_CATEGORY_FOLDER = "pastel-global/categories";
export const CLOUDINARY_DATASHEET_FOLDER = "pastel-global/datasheets";

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

export function cloudinaryConfig() {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
    );
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export const IMAGE_LIMITS = { maxBytes: 8 * 1024 * 1024, formats: "jpg,jpeg,png,webp,avif" };
export const DATASHEET_LIMITS = { maxBytes: 12 * 1024 * 1024, formats: "pdf" };

type UploadKind = "image" | "datasheet";

export function buildUploadSignature(kind: UploadKind, folder?: string) {
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

  if (!apiSecret || !apiKey || !cloudName) {
    throw new Error("Cloudinary is not configured for this environment.");
  }

  const limits = kind === "image" ? IMAGE_LIMITS : DATASHEET_LIMITS;
  const targetFolder =
    folder ??
    (kind === "image" ? CLOUDINARY_IMAGE_FOLDER : CLOUDINARY_DATASHEET_FOLDER);

  const timestamp = Math.round(Date.now() / 1000);
  // Only include parameters the Cloudinary upload endpoint accepts. Size and
  // format are still re-verified server-side after upload.
  const paramsToSign = {
    folder: targetFolder,
    timestamp,
    allowed_formats: limits.formats,
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    cloudName,
    apiKey,
    signature,
    timestamp,
    folder: targetFolder,
    allowedFormats: limits.formats,
    maxFileSize: limits.maxBytes,
    resourceType: kind === "image" ? "image" : "raw",
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/${kind === "image" ? "image" : "raw"}/upload`,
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

/** Confirms an uploaded asset exists, belongs to our folder and is within limits. */
export async function verifyUploadedAsset(
  publicId: string,
  kind: UploadKind,
): Promise<VerifiedAsset> {
  const api = cloudinaryConfig();
  const expectedFolder = kind === "image" ? "pastel-global/" : CLOUDINARY_DATASHEET_FOLDER;
  if (!publicId.startsWith(expectedFolder)) {
    throw new Error("The uploaded asset is outside the permitted storage folder.");
  }

  const resource = await api.api.resource(publicId, {
    resource_type: kind === "image" ? "image" : "raw",
  });

  const limits = kind === "image" ? IMAGE_LIMITS : DATASHEET_LIMITS;
  const bytes = Number(resource.bytes ?? 0);
  if (!bytes || bytes > limits.maxBytes) {
    await safeDestroy(publicId, kind);
    throw new Error("The uploaded file exceeds the permitted size.");
  }

  const format = String(resource.format ?? "").toLowerCase();
  if (!limits.formats.split(",").includes(format)) {
    await safeDestroy(publicId, kind);
    throw new Error("The uploaded file type is not permitted.");
  }

  return {
    publicId: resource.public_id,
    url: resource.secure_url,
    secureUrl: resource.secure_url,
    width: resource.width,
    height: resource.height,
    bytes,
    format,
  };
}

export async function safeDestroy(publicId: string | null | undefined, kind: UploadKind = "image") {
  if (!publicId) return;
  if (!isCloudinaryConfigured()) return;
  try {
    const api = cloudinaryConfig();
    await api.uploader.destroy(publicId, {
      resource_type: kind === "image" ? "image" : "raw",
      invalidate: true,
    });
  } catch (error) {
    console.error(`[cloudinary] failed to delete ${publicId}`, error);
  }
}

/** Optimised delivery URL. Cloudinary applies f_auto/q_auto transformations. */
export function imageUrl(publicId: string | null, fallback: string | null, width = 900) {
  if (publicId && isCloudinaryConfigured() && process.env.CLOUDINARY_CLOUD_NAME) {
    return `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/f_auto,q_auto,w_${width},c_limit/${publicId}`;
  }
  return fallback ?? "";
}
