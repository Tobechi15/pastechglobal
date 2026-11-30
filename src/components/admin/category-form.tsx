"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, ImageIcon, Save, Trash2 } from "lucide-react";
import { saveCategory, deleteCategory } from "@/app/actions/categories";
import { SingleImageUploader } from "@/components/admin/media-manager";
import { slugify } from "@/lib/utils";

type CategoryInitial = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  imagePublicId: string;
  isPublished: boolean;
  sortOrder: number;
};

export function CategoryForm({
  initial,
  canDelete,
  saved,
}: {
  initial?: CategoryInitial;
  canDelete: boolean;
  saved?: boolean;
}) {
  const data = initial ?? {
    name: "",
    slug: "",
    description: "",
    imageUrl: "",
    imagePublicId: "",
    isPublished: true,
    sortOrder: 0,
  };
  const [state, formAction, pending] = useActionState(saveCategory, { status: "idle" });
  const [name, setName] = useState(data.name);
  const [slug, setSlug] = useState(data.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const isEdit = Boolean(initial?.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/categories" className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint hover:text-navy-900">
            <ArrowLeft className="h-3 w-3" /> All categories
          </Link>
          <h1 className="mt-1.5 font-display text-[26px] font-bold tracking-tight text-navy-900">{isEdit ? data.name : "New category"}</h1>
          <p className="mt-1 text-[11.5px] text-ink-muted">Supply divisions group the public catalogue.</p>
        </div>
        <button type="submit" form="category-form" disabled={pending} className="inline-flex h-9 items-center gap-1.5 bg-signal px-4 text-[11.5px] font-semibold text-white hover:bg-signal-strong disabled:opacity-60">
          <Save className="h-3.5 w-3.5" /> {pending ? "Saving…" : "Save category"}
        </button>
      </div>

      {saved ? (
        <div className="flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" /> Category saved.
        </div>
      ) : null}
      {state.status === "error" && state.message ? (
        <div className="flex items-start gap-2 border border-red-200 bg-red-50 px-3 py-2.5 text-[11.5px] text-red-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.message}
        </div>
      ) : null}

      <form id="category-form" action={formAction} className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <input type="hidden" name="id" value={data.id ?? ""} />
        <div className="admin-card">
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-[12.5px] font-semibold text-navy-900">Category details</h2>
          </div>
          <div className="space-y-4 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="category-name" className="field-label">Name *</label>
                <input
                  id="category-name"
                  name="name"
                  required
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (!slugTouched) setSlug(slugify(event.target.value));
                  }}
                  maxLength={120}
                  className="admin-input"
                />
                {state.errors?.name ? <p className="mt-1 text-[10px] text-red-600">{state.errors.name[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="category-slug" className="field-label">Slug *</label>
                <input
                  id="category-slug"
                  name="slug"
                  required
                  value={slug}
                  onChange={(event) => { setSlug(event.target.value); setSlugTouched(true); }}
                  maxLength={140}
                  className="admin-input font-mono text-[11.5px]"
                />
                {state.errors?.slug ? <p className="mt-1 text-[10px] text-red-600">{state.errors.slug[0]}</p> : null}
              </div>
            </div>
            <div>
              <label htmlFor="category-description" className="field-label">Description</label>
              <textarea id="category-description" name="description" defaultValue={data.description} rows={5} maxLength={1000} className="admin-input h-auto py-2 text-[12px] leading-6" />
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <section className="admin-card">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <ImageIcon className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">Cover image</h2>
            </div>
            <div className="p-4">
              <SingleImageUploader initialUrl={data.imageUrl} initialPublicId={data.imagePublicId} folder="categories" />
            </div>
          </section>
          <section className="admin-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium text-navy-900">Published</p>
                <p className="text-[9.5px] text-ink-faint">Visible in the public catalogue</p>
              </div>
              <input type="checkbox" name="isPublished" value="true" defaultChecked={data.isPublished} className="h-4 w-4 accent-[#2563EB]" />
            </div>
            <div className="mt-4">
              <label htmlFor="category-sort" className="field-label">Sort order</label>
              <input id="category-sort" name="sortOrder" type="number" min={0} defaultValue={data.sortOrder} className="admin-input" />
            </div>
          </section>
        </aside>
      </form>

      {isEdit && canDelete ? (
        <div className="flex flex-col gap-3 border border-line bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-medium text-navy-900">Delete category</p>
            <p className="text-[10px] text-ink-faint">Only empty categories can be deleted. Move products first.</p>
          </div>
          <form
            action={deleteCategory}
            onSubmit={(event) => {
              if (!window.confirm(`Delete “${data.name}”? This cannot be undone.`)) event.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={data.id} />
            <button type="submit" className="inline-flex h-8 items-center gap-1.5 border border-red-200 bg-white px-3 text-[10.5px] font-semibold text-red-600 hover:bg-red-50">
              <Trash2 className="h-3 w-3" /> Delete category
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
