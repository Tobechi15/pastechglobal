"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, ChevronDown, ImageIcon, Package, Save, Settings2, SlidersHorizontal, Trash2 } from "lucide-react";
import { saveProduct, deleteProduct } from "@/app/actions/products";
import { ImageManager, DatasheetUploader, type ManagedImage } from "@/components/admin/media-manager";
import { SpecificationsEditor, VariationsEditor } from "@/components/admin/list-editors";
import { slugify } from "@/lib/utils";

type Category = { id: string; name: string };

export type ProductFormInitial = {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  summary: string;
  description: string;
  brand: string;
  categoryId: string;
  status: string;
  availability: string;
  moq: string;
  packaging: string;
  hazmatClass: string;
  origin: string;
  datasheetUrl: string;
  datasheetPublicId: string;
  featured: boolean;
  sortOrder: number;
  images: ManagedImage[];
  specifications: { label: string; value: string; unit?: string | null }[];
  variations: { size: string; packagingType?: string | null; availability: string; leadTime?: string | null }[];
};

const EMPTY: ProductFormInitial = {
  name: "",
  slug: "",
  sku: "",
  summary: "",
  description: "",
  brand: "",
  categoryId: "",
  status: "DRAFT",
  availability: "IN_STOCK",
  moq: "",
  packaging: "",
  hazmatClass: "",
  origin: "",
  datasheetUrl: "",
  datasheetPublicId: "",
  featured: false,
  sortOrder: 0,
  images: [],
  specifications: [],
  variations: [],
};

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[10px] font-medium text-red-600">{message}</p>;
}

export function ProductForm({
  initial,
  categories,
  canPublish,
  canDelete,
  saved,
}: {
  initial?: ProductFormInitial;
  categories: Category[];
  canPublish: boolean;
  canDelete: boolean;
  saved?: boolean;
}) {
  const data = initial ?? EMPTY;
  const [state, formAction, pending] = useActionState(saveProduct, { status: "idle" });
  const [name, setName] = useState(data.name);
  const [slug, setSlug] = useState(data.slug);
  const [status, setStatus] = useState(data.status);
  const isEdit = Boolean(initial?.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/products" className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint transition-colors hover:text-navy-900">
            <ArrowLeft className="h-3 w-3" /> All products
          </Link>
          <h1 className="mt-1.5 font-display text-[26px] font-bold tracking-tight text-navy-900">
            {isEdit ? data.name : "New product"}
          </h1>
          <p className="mt-1 text-[11.5px] text-ink-muted">
            {isEdit ? `Editing ${data.sku}` : "Add the essentials now — you can fill in optional details later."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {data.status === "PUBLISHED" ? (
            <Link href={`/products/${data.slug}`} target="_blank" className="hidden h-9 items-center border border-line bg-white px-3 text-[10.5px] font-medium text-ink-muted hover:text-navy-900 sm:inline-flex">
              View public page
            </Link>
          ) : null}
          <button type="submit" form="product-form" disabled={pending} className="inline-flex h-9 items-center gap-1.5 bg-signal px-4 text-[11.5px] font-semibold text-white hover:bg-signal-strong disabled:opacity-60">
            <Save className="h-3.5 w-3.5" /> {pending ? "Saving…" : "Save product"}
          </button>
        </div>
      </div>

      {saved ? (
        <div className="flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" /> Product saved. Public pages have been revalidated.
        </div>
      ) : null}
      {state.status === "error" && state.message ? (
        <div className="flex items-start gap-2 border border-red-200 bg-red-50 px-3 py-2.5 text-[11.5px] text-red-700" role="alert">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.message}
        </div>
      ) : null}

      <form id="product-form" action={formAction} className="grid gap-4 xl:grid-cols-[1fr_300px]">
        <input type="hidden" name="id" value={data.id ?? ""} />
        <input type="hidden" name="origin" value={data.origin} />
        <input type="hidden" name="hazmatClass" value={data.hazmatClass} />
        <input type="hidden" name="sortOrder" value={data.sortOrder} />

        <div className="space-y-4">
          <section className="admin-card">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <Package className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">Product details</h2>
            </div>
            <div className="space-y-4 p-4">
              <div className="grid gap-4 sm:grid-cols-[1.5fr_1fr]">
                <div>
                  <label htmlFor="name" className="field-label">Product name *</label>
                  <input
                    id="name"
                    name="name"
                    required
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (!isEdit) setSlug(slugify(event.target.value));
                    }}
                    maxLength={200}
                    className="admin-input"
                    placeholder="e.g. Mobilgrease XHP 222"
                  />
                  <ErrorText message={state.errors?.name?.[0]} />
                </div>
                <div>
                  <label htmlFor="categoryId" className="field-label">Category *</label>
                  <select id="categoryId" name="categoryId" required defaultValue={data.categoryId} className="admin-input">
                    <option value="">Choose a category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                  <ErrorText message={state.errors?.categoryId?.[0]} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sku" className="field-label">SKU *</label>
                  <input id="sku" name="sku" required defaultValue={data.sku} maxLength={80} className="admin-input font-mono text-[12px]" placeholder="PG-LUB-XHP222-16" />
                  <ErrorText message={state.errors?.sku?.[0]} />
                </div>
                <div>
                  <label htmlFor="brand" className="field-label">Brand</label>
                  <input id="brand" name="brand" defaultValue={data.brand} maxLength={120} className="admin-input" placeholder="Mobil, Shell, Van Beest…" />
                </div>
              </div>

              <div>
                <label htmlFor="summary" className="field-label">Short summary</label>
                <textarea id="summary" name="summary" defaultValue={data.summary} rows={2} maxLength={500} className="admin-input h-auto py-2 text-[12px]" placeholder="One or two lines shown on catalogue cards." />
                <ErrorText message={state.errors?.summary?.[0]} />
              </div>

              <div>
                <label htmlFor="description" className="field-label">Description</label>
                <textarea id="description" name="description" defaultValue={data.description} rows={6} maxLength={20000} className="admin-input h-auto py-2 text-[12px] leading-6" placeholder="What it is, what it is used for, and anything the buyer should know." />
                <ErrorText message={state.errors?.description?.[0]} />
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <ImageIcon className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">Photos</h2>
              <span className="ml-auto text-[9.5px] text-ink-faint">First image is the cover</span>
            </div>
            <div className="p-4">
              <ImageManager initialImages={data.images} folder="products" canUpload />
            </div>
          </section>

          <section className="admin-card">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <SlidersHorizontal className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">Specifications</h2>
              <span className="ml-auto text-[9.5px] text-ink-faint">Optional</span>
            </div>
            <div className="p-4">
              <SpecificationsEditor initial={data.specifications} />
            </div>
          </section>

          <details className="admin-card group">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
              <Settings2 className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">More options</h2>
              <span className="ml-auto text-[9.5px] text-ink-faint">Sizes, datasheet and page URL</span>
              <ChevronDown className="h-3.5 w-3.5 text-ink-faint" />
            </summary>
            <div className="space-y-5 border-t border-line p-4">
              <div>
                <label htmlFor="slug" className="field-label">Page URL</label>
                <input
                  id="slug"
                  name="slug"
                  required
                  value={slug}
                  onChange={(event) => setSlug(event.target.value)}
                  maxLength={220}
                  className="admin-input font-mono text-[11.5px]"
                />
                <p className="mt-1 font-mono text-[9px] text-ink-faint">/products/{slug || "…"}</p>
                <ErrorText message={state.errors?.slug?.[0]} />
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[11.5px] font-semibold text-navy-900">Sizes &amp; variations</h3>
                  <span className="text-[9.5px] text-ink-faint">Only if this product comes in multiple options</span>
                </div>
                <div className="mt-2">
                  <VariationsEditor initial={data.variations} />
                </div>
              </div>

              <div>
                <h3 className="text-[11.5px] font-semibold text-navy-900">Datasheet</h3>
                <p className="mt-0.5 text-[9.5px] text-ink-faint">Optional PDF shown on the public product page.</p>
                <div className="mt-2">
                  <DatasheetUploader initialUrl={data.datasheetUrl} initialPublicId={data.datasheetPublicId} canUpload />
                </div>
              </div>
            </div>
          </details>
        </div>

        <aside className="space-y-4">
          <section className="admin-card">
            <div className="border-b border-line px-4 py-3">
              <h2 className="text-[12.5px] font-semibold text-navy-900">Publishing</h2>
            </div>
            <div className="space-y-4 p-4">
              {canPublish ? (
                <div>
                  <label htmlFor="status" className="field-label">Status</label>
                  <select id="status" name="status" value={status} onChange={(event) => setStatus(event.target.value)} className="admin-input">
                    <option value="DRAFT">Draft — hidden</option>
                    <option value="PUBLISHED">Published — live</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                  <ErrorText message={state.errors?.status?.[0]} />
                </div>
              ) : (
                <div>
                  <span className="field-label">Status</span>
                  <input type="hidden" name="status" value={data.status} />
                  <p className="border border-line bg-canvas px-3 py-2 text-[11px] text-ink-muted">
                    {data.status} · your role cannot change publishing status.
                  </p>
                </div>
              )}

              <div>
                <label htmlFor="availability" className="field-label">Availability</label>
                <select id="availability" name="availability" defaultValue={data.availability} className="admin-input">
                  <option value="IN_STOCK">In stock</option>
                  <option value="BULK_ORDER">Bulk orders</option>
                  <option value="MADE_TO_ORDER">Made to order</option>
                  <option value="DISCONTINUED">Discontinued</option>
                </select>
              </div>

              <div className="flex items-center justify-between border-t border-line pt-3">
                <div>
                  <p className="text-[11px] font-medium text-navy-900">Featured</p>
                  <p className="text-[9.5px] text-ink-faint">Show on the homepage</p>
                </div>
                <input type="checkbox" name="featured" value="true" defaultChecked={data.featured} className="h-4 w-4 accent-[#2563EB]" />
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="border-b border-line px-4 py-3">
              <h2 className="text-[12.5px] font-semibold text-navy-900">Ordering</h2>
            </div>
            <div className="space-y-3 p-4">
              <div>
                <label htmlFor="packaging" className="field-label">Packaging</label>
                <input id="packaging" name="packaging" defaultValue={data.packaging} maxLength={160} className="admin-input" placeholder="16 kg pail" />
              </div>
              <div>
                <label htmlFor="moq" className="field-label">Minimum order</label>
                <input id="moq" name="moq" defaultValue={data.moq} maxLength={80} className="admin-input" placeholder="1 pail" />
              </div>
            </div>
          </section>
        </aside>
      </form>

      {isEdit ? (
        <details className="admin-card">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[10.5px] text-ink-faint [&::-webkit-details-marker]:hidden">
            <span>Delete product</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </summary>
          <div className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-ink-faint">Deleting removes the product and its images permanently. Enquiries are kept.</p>
            {canDelete ? (
              <form
                action={deleteProduct}
                onSubmit={(event) => {
                  if (!window.confirm(`Delete “${data.name}” permanently? This cannot be undone.`)) event.preventDefault();
                }}
              >
                <input type="hidden" name="id" value={data.id} />
                <button type="submit" className="inline-flex h-8 items-center gap-1.5 border border-red-200 bg-white px-3 text-[10.5px] font-semibold text-red-600 hover:bg-red-50">
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </form>
            ) : (
              <span className="font-mono text-[9px] uppercase tracking-wide text-ink-faint">Delete permission required</span>
            )}
          </div>
        </details>
      ) : null}
    </div>
  );
}
