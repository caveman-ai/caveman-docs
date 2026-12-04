import * as React from "react";
import { cn } from "@/lib/cn";

/* ==========================================================================
 *  Structured reference blocks: <ParamField>, <ResponseField>, and <Badge>.
 *  Clean Mintlify-style schema rows without visual clutter.
 * ======================================================================== */

export function ParamField({
  name,
  type,
  required,
  default: defaultValue,
  children,
}: {
  name: string;
  type?: string | undefined;
  required?: boolean | undefined;
  default?: string | undefined;
  children?: React.ReactNode;
}) {
  return (
    <div className="my-4 border-b border-border pb-4 last:border-0">
      <div className="flex flex-wrap items-center gap-2">
        <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[13px] font-medium text-foreground">{name}</code>
        {type ? <span className="font-mono text-[12px] text-muted-foreground">{type}</span> : null}
        {required ? (
          <span className="rounded border border-warning/30 bg-warning/10 px-1.5 py-px text-[11px] font-medium text-warning">
            required
          </span>
        ) : null}
        {defaultValue ? (
          <span className="text-[12px] text-muted-foreground">
            default: <code className="font-mono text-[12px] text-foreground/85">{defaultValue}</code>
          </span>
        ) : null}
      </div>
      {children ? <div className="component-body mt-2 text-[14px] leading-[1.65] text-foreground/80">{children}</div> : null}
    </div>
  );
}

export function ResponseField({
  name,
  type,
  children,
}: {
  name: string;
  type?: string;
  children?: React.ReactNode;
}) {
  return <ParamField name={name} type={type}>{children}</ParamField>;
}

const BADGE_TONES = {
  neutral: "border-border bg-secondary text-foreground/90",
  live: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
} as const;

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: keyof typeof BADGE_TONES;
  children?: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[11.5px] font-medium leading-none",
        BADGE_TONES[tone] ?? BADGE_TONES.neutral,
      )}
    >
      {children}
    </span>
  );
}
