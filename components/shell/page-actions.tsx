"use client";

import * as React from "react";
import { Check, ChevronDown, Copy, FileText, Globe, MessageSquare, Plug, Sparkles } from "lucide-react";
import { useShell } from "@/components/shell/shell";
import { cn } from "@/lib/cn";

/* ==========================================================================
 *  "Copy page": the page as Markdown on the clipboard, plus a menu with the
 * other ways out (view the Markdown, or open the page in Claude or compact
 *  with a prompt that points at it). Everything reads the `.md` twin, so what
 *  a reader copies is exactly what an agent fetching that URL gets.
 *
 *  The clipboard write has to happen inside the click's user gesture. Fetching
 *  first and awaiting spends the gesture and Safari then refuses the write, so
 *  the fetch promise is handed to ClipboardItem and the browser resolves it.
 * ======================================================================== */

export function PageActions({ markdownHref, pageUrl }: { markdownHref: string; pageUrl: string }) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle");
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const { openConnect } = useShell();

  React.useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(t);
  }, [state]);

  React.useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const copy = React.useCallback(() => {
    setOpen(false);
    const text = fetch(markdownHref).then((res) => {
      if (!res.ok) throw new Error(`markdown twin returned ${res.status}`);
      return res.text();
    });
    const write =
      typeof ClipboardItem === "function"
        ? navigator.clipboard.write([
            new ClipboardItem({ "text/plain": text.then((t) => new Blob([t], { type: "text/plain" })) }),
          ])
        : text.then((t) => navigator.clipboard.writeText(t));
    write.then(
      () => setState("copied"),
      () => setState("failed"),
    );
  }, [markdownHref]);

  const prompt = encodeURIComponent(`Read ${pageUrl} so I can ask questions about it.`);
  const item =
    "flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors hover:bg-accent focus-visible:bg-accent";

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        onClick={openConnect}
        className="hidden h-7 items-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-card px-2.5 text-[12.5px] font-medium text-foreground transition-colors hover:border-input hover:bg-accent md:inline-flex"
      >
        <span className="size-1.5 shrink-0 rounded-full bg-[rgb(var(--live))]" aria-hidden />
        <span>Connect agent</span>
      </button>

      <div ref={root} className="relative flex shrink-0">
        <button
          type="button"
          onClick={copy}
          aria-live="polite"
          aria-label={state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy page as Markdown"}
          className={cn(
            "flex h-7 items-center gap-1.5 whitespace-nowrap rounded-l-md border border-border pl-2.5 pr-2 text-[12.5px] transition-colors hover:bg-accent",
            state === "copied" ? "text-success" : state === "failed" ? "text-destructive" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {state === "copied" ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          <span className="hidden sm:inline">{state === "copied" ? "Copied" : state === "failed" ? "Failed" : "Copy page"}</span>
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="More page actions"
          className="flex h-7 w-7 items-center justify-center rounded-r-md border border-l-0 border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <ChevronDown className={cn("size-3.5 transition-transform duration-200", open && "rotate-180")} aria-hidden />
        </button>

        {open ? (
          <div
            role="menu"
            className="animate-pop absolute right-0 top-9 z-40 w-[280px] rounded-lg border border-border bg-popover p-1 shadow-overlay"
          >
            <button type="button" role="menuitem" onClick={copy} className={item}>
              <Copy className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span>
                <span className="block text-[13px] text-foreground">Copy page as Markdown</span>
                <span className="block text-[12px] text-muted-foreground">Clean plain text for any LLM</span>
              </span>
            </button>
            <a role="menuitem" href={markdownHref} className={item}>
              <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span>
                <span className="block text-[13px] text-foreground">View as Markdown</span>
                <span className="block text-[12px] text-muted-foreground">Open this page&apos;s .md twin</span>
              </span>
            </a>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                openConnect();
              }}
              className={item}
            >
              <Plug className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span>
                <span className="block text-[13px] text-foreground">Connect agent via MCP</span>
                <span className="block text-[12px] text-muted-foreground">Cursor, VS Code, Claude Code, Codex</span>
              </span>
            </button>
            <div className="my-1 h-px bg-border" role="separator" />
            <a role="menuitem" href={`https://claude.ai/new?q=${prompt}`} target="_blank" rel="noreferrer" className={item}>
              <Sparkles className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span>
                <span className="block text-[13px] text-foreground">Open in Claude</span>
                <span className="block text-[12px] text-muted-foreground">Ask questions about this page</span>
              </span>
            </a>
            <a role="menuitem" href={`https://chatgpt.com/?q=${prompt}`} target="_blank" rel="noreferrer" className={item}>
              <MessageSquare className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span>
                <span className="block text-[13px] text-foreground">Open in ChatGPT</span>
                <span className="block text-[12px] text-muted-foreground">Ask questions about this page</span>
              </span>
            </a>
            <a role="menuitem" href={`https://www.perplexity.ai/search/new?q=${prompt}`} target="_blank" rel="noreferrer" className={item}>
              <Globe className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span>
                <span className="block text-[13px] text-foreground">Open in Perplexity</span>
                <span className="block text-[12px] text-muted-foreground">Research this topic with citations</span>
              </span>
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}
