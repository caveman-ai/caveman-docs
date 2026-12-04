"use client";

import * as React from "react";
import { ArrowUpRight, Check, Copy, Plug, Terminal, X } from "lucide-react";
import { cn } from "@/lib/cn";

/* ==========================================================================
 *  Connect Agent dialog — Mintlify-grade MCP & skill discovery modal.
 *  Gives developers one-click installs for Cursor and VS Code, copyable CLI
 *  lines for Claude Code, Codex, and Caveman Cloud setup, plus direct links
 *  to /mcp, /skill.md, and /llms.txt.
 * ======================================================================== */

const MCP_URL = "https://docs.caveman.so/mcp";

function cursorInstallHref(): string {
  const config = JSON.stringify({ url: MCP_URL });
  const encoded = typeof btoa === "function" ? btoa(config) : "";
  return `cursor://anysphere.cursor-deeplink/mcp/install?name=caveman-docs&config=${encodeURIComponent(encoded)}`;
}

function vscodeInstallHref(): string {
  const config = JSON.stringify({ name: "caveman-docs", type: "http", url: MCP_URL });
  return `vscode:mcp/install?${encodeURIComponent(config)}`;
}

const COMMANDS = [
  {
    id: "claude",
    label: "Claude Code",
    hint: "Add docs MCP over Streamable HTTP",
    command: `claude mcp add --transport http caveman-docs ${MCP_URL}`,
  },
  {
    id: "codex",
    label: "Codex CLI",
    hint: "Register docs MCP server",
    command: `codex mcp add caveman-docs --url ${MCP_URL}`,
  },
  {
    id: "cvm",
    label: "Caveman Cloud + all agents",
    hint: "Install cvm, Cloud skills & MCP in every detected agent",
    command: "npx -y @caveman-ai/cloud setup",
  },
] as const;

const JSON_SNIPPET = JSON.stringify(
  {
    mcpServers: {
      "caveman-docs": {
        url: MCP_URL,
      },
    },
  },
  null,
  2,
);

function CopyInline({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = React.useState(false);

  const onCopy = () => {
    navigator.clipboard.writeText(value).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      },
      () => {},
    );
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={copied ? "Copied" : label}
      className={cn(
        "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-border bg-secondary/70 px-2 text-[12px] transition-colors hover:border-input hover:bg-accent",
        copied ? "text-success" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}

export function ConnectAgentDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = React.useState<"cli" | "json">("cli");

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[8vh] sm:pt-[11vh]">
      <div className="fixed inset-0 bg-black/70" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="connect-agent-title"
        className="animate-pop relative z-10 flex max-h-[82dvh] w-full max-w-[600px] flex-col overflow-hidden rounded-[14px] border border-border bg-popover shadow-overlay"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-md border border-border bg-secondary text-foreground">
                <Plug className="size-3.5" aria-hidden />
              </span>
              <h2 id="connect-agent-title" className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                Connect your agent to Caveman docs
              </h2>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              Query live docs over Streamable HTTP MCP (<code className="font-mono text-[12px] text-foreground/90">search_docs</code>,{" "}
              <code className="font-mono text-[12px] text-foreground/90">read_page</code>,{" "}
              <code className="font-mono text-[12px] text-foreground/90">get_quickstart</code>) or fetch clean Markdown directly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close connect agent dialog"
            className="flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <div className="scrollbar-thin space-y-5 overflow-y-auto px-5 py-4">
          {/* Hosted MCP Endpoint */}
          <div>
            <p className="text-[12px] font-medium text-muted-foreground">Hosted MCP endpoint (Streamable HTTP)</p>
            <div className="mt-1.5 flex items-center justify-between gap-2 rounded-[10px] border border-border bg-background px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="size-2 shrink-0 rounded-full bg-[rgb(var(--live))]" aria-hidden />
                <code className="truncate font-mono text-[12.5px] text-foreground">{MCP_URL}</code>
              </div>
              <CopyInline value={MCP_URL} label="Copy URL" />
            </div>
          </div>

          {/* One-click IDE buttons */}
          <div>
            <p className="text-[12px] font-medium text-muted-foreground">One-click IDE install</p>
            <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <a
                href={cursorInstallHref()}
                className="flex h-10 items-center justify-between rounded-[10px] border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:border-input hover:bg-accent"
              >
                <span>Install in Cursor</span>
                <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden />
              </a>
              <a
                href={vscodeInstallHref()}
                className="flex h-10 items-center justify-between rounded-[10px] border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:border-input hover:bg-accent"
              >
                <span>Install in VS Code</span>
                <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden />
              </a>
            </div>
          </div>

          {/* CLI & JSON config */}
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium text-muted-foreground">Terminal &amp; config</p>
              <div className="inline-flex rounded-md border border-border bg-background p-0.5 text-[12px]">
                <button
                  type="button"
                  onClick={() => setTab("cli")}
                  className={cn(
                    "rounded px-2.5 py-0.5 transition-colors",
                    tab === "cli" ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  CLI commands
                </button>
                <button
                  type="button"
                  onClick={() => setTab("json")}
                  className={cn(
                    "rounded px-2.5 py-0.5 transition-colors",
                    tab === "json" ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  MCP JSON
                </button>
              </div>
            </div>

            {tab === "cli" ? (
              <div className="mt-2 space-y-2">
                {COMMANDS.map((item) => (
                  <div key={item.id} className="rounded-[10px] border border-border bg-background p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-foreground">
                        <Terminal className="size-3.5 text-muted-foreground" aria-hidden />
                        {item.label}
                      </span>
                      <CopyInline value={item.command} />
                    </div>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">{item.hint}</p>
                    <pre className="scroll-x scrollbar-thin mt-2 font-mono text-[11.5px] text-foreground/90">
                      <code>{item.command}</code>
                    </pre>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-2 rounded-[10px] border border-border bg-background p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] text-muted-foreground">Paste into mcp.json or Caveman Code MCP settings</span>
                  <CopyInline value={JSON_SNIPPET} label="Copy JSON" />
                </div>
                <pre className="scroll-x scrollbar-thin mt-2 font-mono text-[12px] leading-relaxed text-foreground/90">
                  <code>{JSON_SNIPPET}</code>
                </pre>
              </div>
            )}
          </div>

          {/* Direct Markdown discovery */}
          <div className="border-t border-border pt-4">
            <p className="text-[12px] font-medium text-muted-foreground">Machine-readable files</p>
            <div className="mt-2 flex flex-wrap gap-2 text-[12.5px]">
              <a
                href="/skill.md"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 font-mono text-[12px] text-foreground/90 transition-colors hover:border-input hover:bg-accent"
              >
                /skill.md
                <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden />
              </a>
              <a
                href="/llms.txt"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 font-mono text-[12px] text-foreground/90 transition-colors hover:border-input hover:bg-accent"
              >
                /llms.txt
                <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden />
              </a>
              <a
                href="/llms-index.json"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 font-mono text-[12px] text-foreground/90 transition-colors hover:border-input hover:bg-accent"
              >
                /llms-index.json
                <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden />
              </a>
              <a
                href="/llms-full.txt"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 font-mono text-[12px] text-foreground/90 transition-colors hover:border-input hover:bg-accent"
              >
                /llms-full.txt
                <ArrowUpRight className="size-3 text-muted-foreground" aria-hidden />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
