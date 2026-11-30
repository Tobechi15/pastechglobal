import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText, MessageCircle } from "lucide-react";
import { AVAILABILITY_LABELS, productOrderHref } from "@/lib/site";
import { cn } from "@/lib/utils";

export type CatalogueCardProduct = {
  slug: string;
  name: string;
  sku: string;
  summary: string | null;
  brand: string | null;
  availability: string;
  packaging: string | null;
  images: { url: string; alt: string | null }[];
  category: { name: string; slug: string };
  datasheetUrl?: string | null;
};

const availabilityTone: Record<string, string> = {
  IN_STOCK: "border-emerald-200 bg-emerald-50 text-emerald-700",
  BULK_ORDER: "border-amber-200 bg-amber-50 text-amber-700",
  MADE_TO_ORDER: "border-blue-200 bg-blue-50 text-blue-700",
  DISCONTINUED: "border-slate-200 bg-slate-100 text-slate-500",
};

export function ProductCard({ product, priority = false }: { product: CatalogueCardProduct; priority?: boolean }) {
  const image = product.images[0];
  return (
    <article className="group flex h-full flex-col border border-line bg-white transition-all hover:border-navy-800/25 hover:shadow-card">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[5/4] overflow-hidden bg-slate-100">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt ?? product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 30vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.035]"
          />
        ) : (
          <span className="flex h-full items-center justify-center font-mono text-[10px] uppercase tracking-widest text-ink-faint">
            Image pending
          </span>
        )}
        <span className="absolute left-2.5 top-2.5 flex items-center gap-1.5 bg-white/95 px-1.5 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-navy-900 backdrop-blur">
          <span className={cn("h-1.5 w-1.5 rounded-full", product.availability === "IN_STOCK" ? "bg-emerald-500" : "bg-amber-500")} />
          {AVAILABILITY_LABELS[product.availability]?.split(" /")[0] ?? product.availability}
        </span>
        {product.brand ? (
          <span className="absolute bottom-2.5 left-2.5 max-w-[85%] truncate bg-navy-900/85 px-1.5 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-white/85">
            {product.brand}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-center justify-between gap-2 font-mono text-[8px] uppercase tracking-[0.1em] text-ink-faint">
          <Link href={`/products?category=${product.category.slug}`} className="truncate transition-colors hover:text-safety">
            {product.category.name}
          </Link>
          <span className="shrink-0">{product.sku}</span>
        </div>
        <h3 className="mt-1.5 font-display text-[14.5px] font-semibold leading-snug text-navy-900">
          <Link href={`/products/${product.slug}`} className="transition-colors hover:text-safety">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-[11.5px] leading-[1.35rem] text-ink-muted">{product.summary}</p>

        <div className="mt-2 flex flex-wrap gap-1">
          {product.packaging ? (
            <span className="border border-line px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wide text-ink-muted">{product.packaging}</span>
          ) : null}
          <span className={cn("border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wide", availabilityTone[product.availability])}>
            {AVAILABILITY_LABELS[product.availability]?.split(" /")[0] ?? product.availability}
          </span>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line pt-2">
          <Link href={`/products/${product.slug}`} className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-navy-900">
            Details
          </Link>
          <div className="flex items-center gap-2">
            {product.datasheetUrl ? (
              <a
                href={product.datasheetUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Download datasheet for ${product.name}`}
                className="text-ink-faint transition-colors hover:text-navy-900"
              >
                <FileText className="h-3.5 w-3.5" />
              </a>
            ) : null}
            <a
              href={productOrderHref(product.name, product.sku)}
              target="_blank"
              rel="noreferrer"
              aria-label={`Order ${product.name} on WhatsApp`}
              className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Order
            </a>
            <Link
              href={`/quote?product=${product.slug}`}
              aria-label={`Request a quotation for ${product.name}`}
              className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-safety hover:text-safety-dark"
            >
              Quote <ArrowRight className="h-2.5 w-2.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
