"use client";

import * as React from "react";
import { Maximize2, X } from "lucide-react";
import { cn } from "@/lib/cn";

/* ==========================================================================
 *  Product showcase frame & lightbox.
 *  Frames real product screenshots on Caveman's crisp pixel-art backdrops
 *  (rendered with image-rendering: pixelated, zero blur or AI-slop glow).
 *  Clicking the screenshot opens a clean keyboard-accessible zoom lightbox.
 * ======================================================================== */

const BACKDROPS: Record<string, string> = {
  hills: "/images/showcase/backdrop-hills.webp",
  water: "/images/showcase/backdrop-water.webp",
  mountains: "/images/showcase/backdrop-mountains.webp",
};

export function Showcase({
  src,
  alt,
  backdrop = "hills",
  eyebrow,
  caption,
}: {
  src: string;
  alt: string;
  backdrop?: "hills" | "water" | "mountains" | "none";
  eyebrow?: string;
  caption?: string;
}) {
  const [zoomed, setZoomed] = React.useState(false);

  React.useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomed(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [zoomed]);

  const bgUrl = backdrop !== "none" ? BACKDROPS[backdrop] : undefined;

  return (
    <>
      <figure className="not-prose my-7 overflow-hidden rounded-[14px] border border-border bg-card">
        <div
          className={cn(
            "relative overflow-hidden",
            bgUrl ? "p-3 sm:p-5 md:p-7" : "bg-background p-2 sm:p-3",
          )}
        >
          {bgUrl ? (
            <>
              <img
                src={bgUrl}
                alt=""
                aria-hidden
                className="pixel-backdrop pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-black/20" aria-hidden />
            </>
          ) : null}

          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label={`Zoom screenshot: ${alt}`}
            className="group/shot relative block w-full overflow-hidden rounded-[10px] border border-white/15 bg-shell text-left shadow-overlay focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
          >
            <img
              src={src}
              alt={alt}
              loading="lazy"
              className="block h-auto w-full"
            />
            <span className="pointer-events-none absolute right-2.5 top-2.5 flex items-center gap-1 rounded-md border border-white/15 bg-shell/85 px-2 py-1 text-[11.5px] font-medium text-foreground opacity-0 transition-opacity duration-150 group-hover/shot:opacity-100 group-focus-visible/shot:opacity-100">
              <Maximize2 className="size-3" aria-hidden />
              Zoom
            </span>
          </button>
        </div>

        {eyebrow || caption ? (
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-border bg-card px-4 py-3 text-[13px] leading-relaxed text-muted-foreground">
            <span>
              {eyebrow ? <strong className="mr-2 font-medium text-foreground">{eyebrow}</strong> : null}
              {caption}
            </span>
          </figcaption>
        ) : null}
      </figure>

      {zoomed ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-8"
          onClick={() => setZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="Close zoomed screenshot"
            className="fixed right-4 top-4 z-10 flex size-10 items-center justify-center rounded-lg border border-border bg-popover text-foreground transition-colors hover:bg-accent"
          >
            <X className="size-4" aria-hidden />
          </button>
          <div className="max-h-[90dvh] max-w-[1400px] overflow-auto rounded-[12px] border border-white/15 bg-shell shadow-overlay" onClick={(e) => e.stopPropagation()}>
            <img src={src} alt={alt} className="block h-auto max-h-[84dvh] w-auto max-w-full" />
            {caption ? (
              <p className="border-t border-border bg-card px-4 py-2.5 text-[13px] text-muted-foreground">{caption}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}

export function Frame({ caption, children }: { caption?: string; children?: React.ReactNode }) {
  return (
    <figure className="not-prose my-6 overflow-hidden rounded-[12px] border border-border bg-card">
      <div className="p-3 sm:p-4">{children}</div>
      {caption ? (
        <figcaption className="border-t border-border px-4 py-2.5 text-[13px] text-muted-foreground">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
