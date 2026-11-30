"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, ZoomIn, ZoomOut } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type GalleryImage = { url: string; alt: string | null };

export function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [fullscreenZoomed, setFullscreenZoomed] = useState(false);
  const touchStart = useRef<number | null>(null);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center border border-line bg-slate-50 font-mono text-[10px] uppercase tracking-widest text-ink-faint">
        Product imagery pending
      </div>
    );
  }

  const go = (direction: number) => {
    setActive((current) => (current + direction + images.length) % images.length);
    setZoomed(false);
  };

  const onTouchStart = (event: React.TouchEvent) => {
    touchStart.current = event.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStart.current) - touchStart.current;
    if (Math.abs(delta) > 45) go(delta < 0 ? 1 : -1);
    touchStart.current = null;
  };

  const image = images[active];

  return (
    <div>
      <div
        className="group relative aspect-[4/3] overflow-hidden border border-line bg-[#F3F5F8]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? "Zoom out" : "Zoom in"}
          className="absolute inset-0 z-10 cursor-zoom-in"
        >
          <Image
            key={image.url}
            src={image.url}
            alt={image.alt ?? name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className={cn(
              "object-contain p-2 transition-transform duration-500",
              zoomed ? "scale-[1.8] cursor-zoom-out" : "scale-100",
            )}
          />
        </button>

        <div className="pointer-events-none absolute left-4 top-4 z-20 flex items-center gap-1.5 bg-white/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-navy-900 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Genuine stock
        </div>

        <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5">
          <span className="mr-1 bg-navy-900/70 px-2 py-1 font-mono text-[10px] text-white backdrop-blur-sm">
            {active + 1} / {images.length}
          </span>
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            aria-label="Open fullscreen gallery"
            className="flex h-8 w-8 items-center justify-center bg-white/90 text-navy-900 transition-colors hover:bg-white"
          >
            <Expand className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            className="flex h-8 w-8 items-center justify-center bg-white/90 text-navy-900 transition-colors hover:bg-white"
          >
            {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
          </button>
        </div>

        {images.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-line bg-white/90 text-navy-900 opacity-0 transition-opacity hover:bg-white group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center border border-line bg-white/90 text-navy-900 opacity-0 transition-opacity hover:bg-white group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {images.map((item, index) => (
            <button
              key={item.url}
              type="button"
              onClick={() => {
                setActive(index);
                setZoomed(false);
              }}
              aria-label={`View image ${index + 1}`}
              className={cn(
                "relative h-16 w-16 shrink-0 overflow-hidden border-2 bg-slate-100 transition-colors",
                index === active ? "border-safety" : "border-transparent hover:border-line",
              )}
            >
              <Image src={item.url} alt={item.alt ?? `${name} thumbnail ${index + 1}`} fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <Dialog open={fullscreen} onOpenChange={(open) => { setFullscreen(open); setFullscreenZoomed(false); }}>
        <DialogContent className="max-w-6xl border-navy-700 bg-navy-950 p-0 text-white">
          <DialogTitle className="sr-only">{name} image gallery</DialogTitle>
          <div
            className="relative flex h-[78vh] items-center justify-center overflow-hidden"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <Image
              src={image.url}
              alt={image.alt ?? name}
              fill
              sizes="100vw"
              className={cn("object-contain p-6 transition-transform duration-300", fullscreenZoomed ? "scale-150 cursor-zoom-out" : "scale-100")}
            />
            <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                disabled={images.length < 2}
                aria-label="Previous image"
                className="flex h-9 w-9 items-center justify-center bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="bg-white/10 px-3 py-1.5 font-mono text-[11px]">
                {active + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={() => go(1)}
                disabled={images.length < 2}
                aria-label="Next image"
                className="flex h-9 w-9 items-center justify-center bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setFullscreenZoomed((z) => !z)}
                aria-label={fullscreenZoomed ? "Zoom out" : "Zoom in"}
                className="ml-2 flex h-9 w-9 items-center justify-center bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                {fullscreenZoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
