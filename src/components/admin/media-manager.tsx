"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, FileText, ImagePlus, Loader2, Star, Trash2, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";

type UploadKind = "image" | "datasheet";
type UploadFolder = "products" | "categories";

type SignedUpload = {
  cloudName: string;
  apiKey: string;
  signature: string;
  timestamp: number;
  folder: string;
  allowedFormats: string;
  maxFileSize: number;
  uploadUrl: string;
};

export type ManagedImage = {
  url: string;
  publicId?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
  sortOrder: number;
  isPrimary: boolean;
};

export type VerifiedMedia = {
  publicId: string;
  secureUrl: string;
  width?: number;
  height?: number;
  bytes: number;
  format: string;
};

async function uploadAsset(
  file: File,
  kind: UploadKind,
  folder: UploadFolder,
  onProgress: (percent: number) => void,
): Promise<VerifiedMedia> {
  const signResponse = await fetch("/api/uploads/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, folder }),
  });
  const signed = (await signResponse.json()) as SignedUpload & { error?: string };
  if (!signResponse.ok) throw new Error(signed.error ?? "Could not authorise the upload.");

  if (file.size > signed.maxFileSize) {
    throw new Error(`File is larger than the ${(signed.maxFileSize / 1024 / 1024).toFixed(0)}MB limit.`);
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signed.apiKey);
  formData.append("timestamp", String(signed.timestamp));
  formData.append("signature", signed.signature);
  formData.append("folder", signed.folder);
  formData.append("allowed_formats", signed.allowedFormats);

  const uploaded = await new Promise<{ public_id: string; secure_url: string }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", signed.uploadUrl);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      try {
        const payload = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && payload.public_id) resolve(payload);
        else reject(new Error(payload.error?.message ?? "Cloudinary rejected the upload."));
      } catch {
        reject(new Error("Cloudinary returned an unreadable response."));
      }
    };
    xhr.onerror = () => reject(new Error("The upload connection failed."));
    xhr.send(formData);
  });

  const verifyResponse = await fetch("/api/uploads/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ publicId: uploaded.public_id, kind }),
  });
  const verified = (await verifyResponse.json()) as VerifiedMedia & { error?: string };
  if (!verifyResponse.ok) throw new Error(verified.error ?? "The uploaded asset could not be verified.");

  return verified;
}

export function ImageManager({
  initialImages,
  folder = "products",
  canUpload = true,
}: {
  initialImages: ManagedImage[];
  folder?: UploadFolder;
  canUpload?: boolean;
}) {
  const [images, setImages] = useState<ManagedImage[]>(
    initialImages.map((image, index) => ({ ...image, sortOrder: index, isPrimary: index === 0 })),
  );
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const commit = (next: ManagedImage[]) => {
    const normalised = next.map((image, index) => ({ ...image, sortOrder: index, isPrimary: false }));
    if (normalised.length) {
      const primaryIndex = Math.min(
        Math.max(0, next.findIndex((image) => image.isPrimary)),
        normalised.length - 1,
      );
      normalised[primaryIndex] = { ...normalised[primaryIndex], isPrimary: true };
    }
    setImages(normalised);
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    for (const file of Array.from(files)) {
      try {
        setProgress(0);
        const asset = await uploadAsset(file, "image", folder, setProgress);
        setImages((current) => {
          const next = [
            ...current,
            {
              url: asset.secureUrl,
              publicId: asset.publicId,
              alt: "",
              width: asset.width ?? null,
              height: asset.height ?? null,
              sortOrder: current.length,
              isPrimary: current.length === 0,
            },
          ];
          return next;
        });
      } catch (uploadError) {
        setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
      } finally {
        setProgress(null);
      }
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const move = (index: number, direction: number) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const primaryIndex = next.findIndex((image) => image.isPrimary);
    [next[index], next[target]] = [next[target], next[index]];
    next.forEach((image, i) => { image.isPrimary = i === primaryIndex; });
    commit(next);
  };

  return (
    <div>
      <input type="hidden" name="images" value={JSON.stringify(images)} />

      {images.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {images.map((image, index) => (
            <div key={`${image.url}-${index}`} className="flex gap-3 border border-line bg-white p-2">
              <div className="relative h-[74px] w-[74px] shrink-0 overflow-hidden rounded border border-line bg-canvas">
                <Image src={image.url} alt={image.alt || "Product image"} fill sizes="74px" className="object-cover" />
                {image.isPrimary ? (
                  <span className="absolute inset-x-0 bottom-0 bg-navy-900/85 py-0.5 text-center font-mono text-[7px] uppercase tracking-wide text-white">Primary</span>
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <input
                  value={image.alt ?? ""}
                  onChange={(event) => {
                    const next = images.map((item, i) => (i === index ? { ...item, alt: event.target.value } : item));
                    setImages(next);
                  }}
                  placeholder="Alt text / caption"
                  maxLength={200}
                  className="h-7 w-full rounded border border-line px-2 text-[10.5px] outline-none focus:border-signal"
                />
                <div className="mt-1.5 flex items-center gap-1">
                  <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move image up" className="flex h-6 w-6 items-center justify-center border border-line text-ink-muted hover:bg-slate-50 disabled:opacity-30">
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button type="button" onClick={() => move(index, 1)} disabled={index === images.length - 1} aria-label="Move image down" className="flex h-6 w-6 items-center justify-center border border-line text-ink-muted hover:bg-slate-50 disabled:opacity-30">
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => commit(images.map((item, i) => ({ ...item, isPrimary: i === index })))}
                    aria-label="Set as primary image"
                    className={cn("flex h-6 items-center gap-1 border px-1.5 font-mono text-[8px] uppercase tracking-wide", image.isPrimary ? "border-amber-300 bg-amber-50 text-amber-700" : "border-line text-ink-muted hover:bg-slate-50")}
                  >
                    <Star className="h-2.5 w-2.5" /> {image.isPrimary ? "Primary" : "Set primary"}
                  </button>
                  <button
                    type="button"
                    onClick={() => commit(images.filter((_, i) => i !== index))}
                    aria-label="Remove image"
                    className="ml-auto flex h-6 w-6 items-center justify-center border border-line text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center border border-dashed border-line bg-canvas px-4 py-8 text-center">
          <ImagePlus className="h-5 w-5 text-ink-faint" />
          <p className="mt-2 text-[11px] font-medium text-navy-900">No images attached</p>
          <p className="mt-0.5 text-[10px] text-ink-faint">Add up to 24 images. The first image is the catalogue primary.</p>
        </div>
      )}

      {error ? <p className="mt-2 border border-red-200 bg-red-50 px-2.5 py-1.5 text-[10.5px] text-red-700">{error}</p> : null}

      {progress !== null ? (
        <div className="mt-3">
          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-wide text-ink-faint">
            <span className="inline-flex items-center gap-1.5"><Loader2 className="h-3 w-3 animate-spin" /> Uploading to Cloudinary</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full bg-signal transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : null}

      {canUpload ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-line bg-white px-3 text-[10.5px] font-semibold text-navy-900 hover:bg-slate-50">
            <UploadCloud className="h-3.5 w-3.5" /> Upload images
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden" onChange={(event) => handleFiles(event.target.files)} />
          </label>
          <span className="text-[9.5px] text-ink-faint">JPG, PNG, WebP or AVIF · max 8MB each</span>
        </div>
      ) : null}
    </div>
  );
}

export function SingleImageUploader({
  initialUrl,
  initialPublicId,
  folder = "categories",
  canUpload = true,
}: {
  initialUrl?: string | null;
  initialPublicId?: string | null;
  folder?: UploadFolder;
  canUpload?: boolean;
}) {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [publicId, setPublicId] = useState(initialPublicId ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      setProgress(0);
      const asset = await uploadAsset(file, "image", folder, setProgress);
      setUrl(asset.secureUrl);
      setPublicId(asset.publicId);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <input type="hidden" name="imageUrl" value={url} />
      <input type="hidden" name="imagePublicId" value={publicId} />
      {url ? (
        <div className="relative aspect-[16/9] overflow-hidden border border-line bg-canvas">
          <Image src={url} alt="Category cover" fill sizes="400px" className="object-cover" />
          <button
            type="button"
            onClick={() => { setUrl(""); setPublicId(""); }}
            aria-label="Remove category image"
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center bg-white/90 text-red-600 hover:bg-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="flex aspect-[16/9] flex-col items-center justify-center border border-dashed border-line bg-canvas text-center">
          <ImagePlus className="h-5 w-5 text-ink-faint" />
          <p className="mt-1.5 text-[10.5px] text-ink-faint">No cover image</p>
        </div>
      )}
      {error ? <p className="mt-1.5 text-[10px] text-red-600">{error}</p> : null}
      {progress !== null ? (
        <p className="mt-1.5 font-mono text-[9px] uppercase tracking-wide text-ink-faint">Uploading {progress}%</p>
      ) : null}
      {canUpload ? (
        <label className="mt-2 inline-flex h-8 cursor-pointer items-center gap-1.5 border border-line bg-white px-3 text-[10.5px] font-semibold text-navy-900 hover:bg-slate-50">
          <UploadCloud className="h-3.5 w-3.5" /> {url ? "Replace image" : "Upload cover image"}
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} />
        </label>
      ) : null}
    </div>
  );
}

export function DatasheetUploader({
  initialUrl,
  initialPublicId,
  canUpload = true,
}: {
  initialUrl?: string | null;
  initialPublicId?: string | null;
  canUpload?: boolean;
}) {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [publicId, setPublicId] = useState(initialPublicId ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      setProgress(0);
      const asset = await uploadAsset(file, "datasheet", "products", setProgress);
      setUrl(asset.secureUrl);
      setPublicId(asset.publicId);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <input type="hidden" name="datasheetUrl" value={url} />
      <input type="hidden" name="datasheetPublicId" value={publicId} />
      {url ? (
        <div className="flex items-center gap-2.5 border border-line bg-white px-3 py-2.5">
          <FileText className="h-4 w-4 shrink-0 text-red-600" />
          <div className="min-w-0 flex-1">
            <a href={url} target="_blank" rel="noreferrer" className="block truncate text-[11px] font-medium text-signal hover:underline">Technical datasheet (PDF)</a>
            <p className="font-mono text-[8px] uppercase tracking-wide text-ink-faint">{publicId ? "Cloudinary asset" : "Seeded local asset"}</p>
          </div>
          <button type="button" onClick={() => { setUrl(""); setPublicId(""); }} aria-label="Remove datasheet" className="text-ink-faint hover:text-red-600">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <p className="border border-dashed border-line bg-canvas px-3 py-4 text-center text-[10.5px] text-ink-faint">No datasheet attached.</p>
      )}
      {error ? <p className="mt-2 text-[10.5px] text-red-600">{error}</p> : null}
      {progress !== null ? (
        <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wide text-ink-faint"><Loader2 className="h-3 w-3 animate-spin" /> Uploading {progress}%</p>
      ) : null}
      {canUpload ? (
        <label className="mt-2 inline-flex h-8 cursor-pointer items-center gap-1.5 border border-line bg-white px-3 text-[10.5px] font-semibold text-navy-900 hover:bg-slate-50">
          <UploadCloud className="h-3.5 w-3.5" /> {url ? "Replace PDF" : "Upload PDF"}
          <input ref={inputRef} type="file" accept="application/pdf" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} />
        </label>
      ) : null}
    </div>
  );
}
