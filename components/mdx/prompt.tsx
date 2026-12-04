"use client";

import * as React from "react";
import { Check, Copy, MessageSquare, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";

/* ==========================================================================
 *  <Prompt> — Mintlify-style copyable agent prompt card.
 *  Gives readers a one-click Copy button plus direct handoffs to Claude and
 *  ChatGPT so they can delegate setup or debugging straight to their agent.
 * ======================================================================== */

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return extractText(props.children);
  }
  return "";
}

export function Prompt({
  title = "Prompt for your coding agent",
  description,
  children,
}: {
  title?: string;
  description?: string;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = React.useState(false);
  const text = React.useMemo(() => extractText(children).replace(/\s+/g, " ").trim(), [children]);

  const onCopy = () => {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      },
      () => {},
    );
  };

  const encoded = encodeURIComponent(text);

  return (
    <div className="not-prose my-5 overflow-hidden rounded-[12px] border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Sparkles className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
          <span className="truncate text-[12.5px] font-medium text-foreground">{title}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onCopy}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-secondary/70 px-2.5 text-[12px] transition-colors hover:border-input hover:bg-accent",
              copied ? "text-success" : "text-foreground/90",
            )}
          >
            {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
            {copied ? "Copied" : "Copy prompt"}
          </button>
          <a
            href={`https://claude.ai/new?q=${encoded}`}
            target="_blank"
            rel="noreferrer"
            className="hidden h-7 items-center gap-1 rounded-md border border-border px-2 text-[12px] text-muted-foreground transition-colors hover:border-input hover:bg-accent hover:text-foreground sm:inline-flex"
          >
            Claude
          </a>
          <a
            href={`https://chatgpt.com/?q=${encoded}`}
            target="_blank"
            rel="noreferrer"
            className="hidden h-7 items-center gap-1 rounded-md border border-border px-2 text-[12px] text-muted-foreground transition-colors hover:border-input hover:bg-accent hover:text-foreground sm:inline-flex"
          >
            <MessageSquare className="size-3" aria-hidden />
            ChatGPT
          </a>
        </div>
      </div>
      <div className="bg-background px-4 py-3.5 text-[13.5px] leading-[1.65] text-foreground/90">
        {description ? <p className="mb-2 text-[12.5px] text-muted-foreground">{description}</p> : null}
        <p className="font-mono text-[12.5px] leading-[1.7] text-foreground/90">{text}</p>
      </div>
    </div>
  );
}
