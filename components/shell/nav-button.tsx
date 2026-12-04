"use client";

import { Menu, Plug, Search } from "lucide-react";
import { useShell } from "@/components/shell/shell";

/** The sidebar's way in below the `lg` breakpoint. */
export function MobileNavButton() {
  const { openNav } = useShell();
  return (
    <button
      type="button"
      onClick={openNav}
      aria-label="Open navigation"
      className="-ml-1.5 flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
    >
      <Menu className="size-4" aria-hidden />
    </button>
  );
}

export function SearchButton({ className, children }: { className?: string; children?: React.ReactNode }) {
  const { openSearch } = useShell();
  return (
    <button type="button" onClick={openSearch} aria-label="Search docs" className={className}>
      {children ?? <Search className="size-4" aria-hidden />}
    </button>
  );
}

export function ConnectAgentButton({ className, children }: { className?: string; children?: React.ReactNode }) {
  const { openConnect } = useShell();
  return (
    <button
      type="button"
      onClick={openConnect}
      className={
        className ??
        "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-card px-2.5 text-[12.5px] font-medium text-foreground transition-colors hover:border-input hover:bg-accent"
      }
    >
      {children ?? (
        <>
          <span className="size-1.5 shrink-0 rounded-full bg-[rgb(var(--live))]" aria-hidden />
          <Plug className="size-3.5 text-muted-foreground" aria-hidden />
          <span>Connect agent</span>
        </>
      )}
    </button>
  );
}
