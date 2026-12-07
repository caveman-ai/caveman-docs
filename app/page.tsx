import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plug, Search } from "lucide-react";
import { DocIcon } from "@/components/mdx/icon";
import { ConnectAgentButton, SearchButton } from "@/components/shell/nav-button";
import { HeaderRow, Panel } from "@/components/shell/panel";
import { ProductGlyph } from "@/components/shell/shell";
import { CopyButton } from "@/components/ui/copy-button";
import { getPage, getProducts, type DocPage } from "@/lib/content";
import { PRODUCT_META } from "@/lib/nav";
import { highlightCode } from "@/lib/shiki";

/* ==========================================================================
 *  The front page gets a developer or coding agent to a working deploy,
 *  sandbox, or gateway trace within 60 seconds. Four products, ready-to-run
 *  templates, and a full page directory backed directly by docs.json.
 * ======================================================================== */

function page(slug: string): DocPage {
  const found = getPage(slug);
  if (!found) throw new Error(`Home page links to "${slug}", which is not in docs.json.`);
  return found;
}

const CHOOSER = [
  {
    id: "caveman",
    summary:
      "Caveman 5.0: six rocks in one install under Apache-2.0. Cuts whole Claude Code session costs by 42.9% with query-aware trim-2 input compression (32/32 passed, 0 cache busts), plus Auto routing, Blocks, Browse, and the response skill.",
    lang: "bash",
    label: "Install Caveman 5.0 (one command, 30+ coding agents)",
    snippet: [
      "# Caveman 5.0: all six rocks on by default (Node.js 22.13+)",
      "npx @caveman-ai/cli@latest",
      "",
      "# Only want shorter replies? Install the skill alone",
      "npx skills add JuliusBrussee/caveman -g",
    ].join("\n"),
    start: "caveman/quickstart",
    links: ["caveman/index", "caveman/benchmarks", "caveman/skills", "caveman/cli-reference"],
  },
  {
    id: "cloud",
    summary:
      "Deploy durable agents from AGENT.md folders or code, run zero-credential isolated sandboxes, route unified multi-provider inference at list price (0% token markup) or BYOK, and gate changes with traces and evals.",
    lang: "bash",
    label: "Connect your coding agent or deploy a template",
    snippet: [
      "# Connect Claude Code, Codex, Cursor, or Caveman Code",
      "npx -y @caveman-ai/cloud setup",
      "",
      "# Deploy an agent from a template in 30 seconds",
      "cvm agent init pr-reviewer ./my-agent",
      "cvm deploy ./my-agent --budget 2",
      'cvm run pr-reviewer "Review the latest PR diff"',
    ].join("\n"),
    start: "quickstart",
    links: ["templates/index", "agents/deploy-and-run", "sandboxes/overview", "sandboxes/benchmarks"],
  },
  {
    id: "code",
    summary:
      "Desktop, CLI, Web, and Mobile coding agent with mission-driven Chiefs, guided PR review, parallel worktrees, Harness, and persistent Cloud computers.",
    lang: "bash",
    label: "Install the CLI (shares the local daemon with Desktop)",
    snippet: [
      "npm install -g @caveman-ai/code",
      "caveman-code chat",
      "",
      "# Inspect workspaces, MCP servers, and traces",
      "caveman-code mcp",
      "caveman-code trace",
    ].join("\n"),
    start: "code/index",
    links: ["code/chiefs", "code/review-and-workflows", "code/how-it-uses-our-stack", "code/cloud-computers"],
  },
  {
    id: "agent-sdk",
    summary:
      "Define agents declaratively in TypeScript or AGENT.md, run locally on Harness with Caveman Gates and 30 fail-closed graders, then plan, diff, and deploy to Caveman Cloud.",
    lang: "typescript",
    label: "Define locally, run in-process, or deploy to Cloud",
    snippet: [
      'import { defineAgent, runInProcess } from "@caveman-ai/agent";',
      "",
      "const helper = defineAgent({",
      '  name: "helper",',
      '  instructions: "Answer concisely.",',
      '  computer: "none",',
      "});",
      'const res = await runInProcess({ agent: helper, task: "Summarize status", model: "anthropic/claude-sonnet-4-6" });',
    ].join("\n"),
    start: "agent/index",
    links: ["agent/declarative-agents", "agent/harness", "agent/sessions-and-gates", "agent/cloud-and-sandboxes"],
  },
] as const;

const TEMPLATES: { slug: string; icon: string; cmd: string }[] = [
  { slug: "templates/ask-caveman", icon: "magnifying-glass-chart", cmd: "cvm agent init ask" },
  { slug: "templates/support-slack", icon: "message", cmd: "cvm agent init support-slack" },
  { slug: "templates/pr-reviewer", icon: "shield-check", cmd: "cvm agent init pr-reviewer" },
  { slug: "templates/researcher-drive", icon: "calendar", cmd: "cvm agent init researcher-drive" },
  { slug: "templates/ts-tools", icon: "code", cmd: "cvm agent init ts-tools" },
  { slug: "sandboxes/overview", icon: "server", cmd: "cvm sandbox up" },
];

const POPULAR: { slug: string; icon: string }[] = [
  { slug: "agent/declarative-agents", icon: "rocket" },
  { slug: "code/chiefs", icon: "sparkles" },
  { slug: "code/review-and-workflows", icon: "shield-check" },
  { slug: "code/how-it-uses-our-stack", icon: "cpu" },
  { slug: "agent/cloud-and-sandboxes", icon: "server" },
  { slug: "guides/agent-native-setup", icon: "robot" },
  { slug: "cli/cvm", icon: "terminal" },
  { slug: "guides/evals", icon: "flask" },
];

export default async function Home() {
  const products = getProducts();
  const chooser = await Promise.all(
    CHOOSER.map(async (c) => ({
      ...c,
      product: products.find((p) => p.id === c.id)!,
      meta: PRODUCT_META[c.id]!,
      html: await highlightCode(c.snippet, c.lang),
      startPage: page(c.start),
      linkPages: c.links.map(page),
    })),
  );

  return (
    <Panel
      header={
        <HeaderRow
          actions={
            <div className="flex items-center gap-1.5">
              <ConnectAgentButton />
              <a
                href="https://app.caveman.so"
                target="_blank"
                rel="noreferrer"
                className="hidden h-7 items-center gap-1 rounded-md border border-border px-2.5 text-[12.5px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:flex"
              >
                Cloud console
                <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </div>
          }
        >
          <span className="text-[13px] text-foreground">Documentation</span>
        </HeaderRow>
      }
    >
      <main id="main" className="mx-auto max-w-[1120px] px-5 pb-24 pt-12 sm:px-8 lg:px-12 lg:pt-16">
        {/* -- Hero ----------------------------------------------------- */}
        <section className="max-w-[920px]">
          <h1 className="text-balance text-[28px] font-semibold leading-[1.12] tracking-[-0.028em] text-foreground sm:text-[42px]">
            Caveman docs.{" "}
            <span className="text-muted-foreground">
              Start with Caveman 5.0 for 42.9% cheaper coding-agent sessions, deploy declarative agents on Harness, run zero-credential sandboxes, and route unified inference at list price.
            </span>
          </h1>
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <SearchButton className="group flex h-11 w-full max-w-[420px] items-center gap-3 rounded-[10px] border border-border bg-card px-3.5 text-left text-[14px] text-muted-foreground transition-colors hover:border-input hover:text-foreground">
              <Search className="size-4" aria-hidden />
              <span className="flex-1">Search products, CLI, Agent SDK, Chiefs</span>
              <kbd className="rounded border border-border bg-secondary px-1.5 text-[11px] leading-[18px]">⌘K</kbd>
            </SearchButton>
            <ConnectAgentButton className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-[10px] bg-primary px-4 text-[13.5px] font-medium text-primary-foreground transition-transform active:scale-[0.98]">
              <Plug className="size-4" aria-hidden />
              <span>Connect your agent</span>
            </ConnectAgentButton>
            <Link
              href="/guides/agent-native-setup"
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-[10px] border border-border bg-card px-4 text-[13.5px] text-foreground transition-colors hover:border-input hover:bg-accent"
            >
              Agent-native setup
              <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
            </Link>
          </div>
          <p className="mt-3.5 text-[13px] text-muted-foreground">
            Reading as an agent? Connect via MCP at{" "}
            <a href="/mcp" className="font-mono text-[12.5px] text-foreground/90 underline decoration-foreground/25 underline-offset-[3px] hover:decoration-foreground/70">
              /mcp
            </a>
            , fetch{" "}
            <a href="/skill.md" className="font-mono text-[12.5px] text-foreground/90 underline decoration-foreground/25 underline-offset-[3px] hover:decoration-foreground/70">
              /skill.md
            </a>{" "}
            or{" "}
            <a href="/llms.txt" className="font-mono text-[12.5px] text-foreground/90 underline decoration-foreground/25 underline-offset-[3px] hover:decoration-foreground/70">
              /llms.txt
            </a>
            , or append <code className="font-mono text-[12.5px] text-foreground/90">.md</code> to any URL.
          </p>
        </section>

        {/* -- Visual product preview strip ----------------------------- */}
        <section aria-label="Product previews" className="mt-12 grid gap-4 lg:grid-cols-2">
          <Link
            href="/code"
            className="group overflow-hidden rounded-[14px] border border-border bg-card transition-colors hover:border-input"
          >
            <div className="relative overflow-hidden p-4 sm:p-5">
              <img
                src="/images/showcase/backdrop-hills.webp"
                alt=""
                aria-hidden
                className="pixel-backdrop pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-black/20" aria-hidden />
              <div className="relative overflow-hidden rounded-[9px] border border-white/15 bg-shell shadow-overlay">
                <img
                  src="/images/showcase/code-workspace.webp"
                  alt="Caveman Code desktop workspace showing project-icon Chiefs in the sidebar, parallel worktree chats, One Auto picker, Cloud targeting, and a structured Changed 4 files diff card"
                  className="block aspect-[16/10] w-full object-cover object-top"
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-foreground">Caveman Code</p>
                <p className="truncate text-[12.5px] text-muted-foreground">
                  Chiefs, structured transcripts, guided PR review, and Cloud computers
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden />
            </div>
          </Link>

          <Link
            href="/cloud"
            className="group overflow-hidden rounded-[14px] border border-border bg-card transition-colors hover:border-input"
          >
            <div className="relative overflow-hidden p-4 sm:p-5">
              <img
                src="/images/showcase/backdrop-mountains.webp"
                alt=""
                aria-hidden
                className="pixel-backdrop pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-black/25" aria-hidden />
              <div className="relative overflow-hidden rounded-[9px] border border-white/15 bg-shell shadow-overlay">
                <img
                  src="/images/showcase/cloud-home.webp"
                  alt="Caveman Cloud console showing Build, Deploy, Run blocks, ready-to-deploy templates, Connectors, Traces, and Evals"
                  className="block aspect-[16/10] w-full object-cover object-top"
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-foreground">Caveman Cloud &amp; Agent SDK</p>
                <p className="truncate text-[12.5px] text-muted-foreground">
                  Declarative AGENT.md deploys, cloud sandboxes, traces, and eval gates
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden />
            </div>
          </Link>
        </section>

        {/* -- Quick deploy templates ----------------------------------- */}
        <section aria-labelledby="templates" className="mt-14 lg:mt-16">
          <SectionLabel id="templates" index="01">
            Deploy in 30 seconds
          </SectionLabel>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATES.map(({ slug, icon, cmd }) => {
              const p = page(slug);
              return (
                <li key={slug}>
                  <Link
                    href={p.href}
                    className="group flex h-full flex-col rounded-[12px] border border-border bg-card p-4 transition-colors hover:border-input hover:bg-accent"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-secondary text-foreground">
                        <DocIcon name={icon} className="size-4" />
                      </span>
                      <code className="truncate rounded border border-border bg-background px-2 py-0.5 font-mono text-[11.5px] text-muted-foreground group-hover:text-foreground">
                        {cmd}
                      </code>
                    </span>
                    <span className="mt-3.5 text-[14.5px] font-medium text-foreground">{p.navTitle}</span>
                    <span className="mt-1 line-clamp-2 text-[13px] leading-[1.55] text-muted-foreground">{p.description}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* -- Product chooser ------------------------------------------ */}
        <section aria-labelledby="choose" className="mt-20 lg:mt-24">
          <SectionLabel id="choose" index="02">
            Choose your product
          </SectionLabel>
          <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {chooser.map((c) => (
              <article
                key={c.id}
                className="flex min-w-0 flex-col rounded-[14px] border border-border bg-card p-5 sm:p-6"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.05] text-foreground">
                    <ProductGlyph id={c.id} className="size-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[19px] font-semibold tracking-[-0.015em] text-foreground">
                      <Link href={c.product.href} className="hover:underline hover:decoration-foreground/30 hover:underline-offset-4">
                        {c.product.name}
                      </Link>
                    </h2>
                    <p className="text-[12.5px] text-muted-foreground">
                      {c.meta.tag} · {c.meta.where}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-pretty text-[14.5px] leading-[1.6] text-foreground/80">{c.summary}</p>

                <figure className="mt-5 overflow-hidden rounded-[10px] border border-border bg-background">
                  <figcaption className="flex h-9 items-center justify-between border-b border-border pl-4 pr-1.5">
                    <span className="text-[12.5px] text-muted-foreground">{c.label}</span>
                    <CopyButton value={c.snippet} />
                  </figcaption>
                  <pre className="scroll-x scrollbar-thin px-4 py-3.5 font-mono text-[12.5px] leading-[1.7] [&_*]:font-mono">
                    <code dangerouslySetInnerHTML={{ __html: c.html }} />
                  </pre>
                </figure>

                <ul className="mt-5 grid gap-x-4 gap-y-0.5 sm:grid-cols-2">
                  {c.linkPages.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={p.href}
                        className="group flex h-8 items-center gap-1.5 text-[13.5px] text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <ArrowRight
                          className="size-3.5 opacity-50 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:opacity-100"
                          aria-hidden
                        />
                        {p.navTitle}
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
                  <Link
                    href={c.startPage.href}
                    className="group inline-flex h-9 items-center gap-2 rounded-full bg-primary pl-4 pr-3 text-[13.5px] font-medium text-primary-foreground transition-transform active:scale-[0.98]"
                  >
                    Start with {c.product.name}
                    <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                  <a
                    href={c.meta.link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-[13.5px] text-muted-foreground transition-colors hover:border-input hover:text-foreground"
                  >
                    {c.meta.link.label}
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-150 group-hover:-translate-y-px group-hover:translate-x-px"
                      aria-hidden
                    />
                  </a>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-muted-foreground">
            Every product works on its own or together: local tools never require Cloud, and the same <code className="font-mono text-[12.5px] text-foreground/90">AGENT.md</code> folder or Harness code deploys to Cloud when you are ready.{" "}
            <Link href={page("reference/repositories").href} className="text-foreground underline decoration-foreground/25 underline-offset-[3px] hover:decoration-foreground/70">
              Repositories & packages map
            </Link>
            {" · "}
            <Link href={page("caveman/product-model").href} className="text-foreground underline decoration-foreground/25 underline-offset-[3px] hover:decoration-foreground/70">
              Local layer model
            </Link>
          </p>
        </section>

        {/* -- Popular -------------------------------------------------- */}
        <section aria-labelledby="popular" className="mt-20 lg:mt-24">
          <SectionLabel id="popular" index="03">
            Popular references
          </SectionLabel>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {POPULAR.map(({ slug, icon }) => {
              const p = page(slug);
              const product = products.find((x) => x.id === p.product)!;
              return (
                <li key={slug}>
                  <Link
                    href={p.href}
                    className="group flex h-full flex-col rounded-[12px] border border-border bg-card p-4 transition-colors hover:border-input hover:bg-accent"
                  >
                    <span className="flex items-center justify-between">
                      <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-secondary text-foreground">
                        <DocIcon name={icon} className="size-4" />
                      </span>
                      <span className="flex items-center gap-1 text-[11.5px] text-muted-foreground">
                        <ProductGlyph id={product.id} className="size-3" />
                        {product.name}
                      </span>
                    </span>
                    <span className="mt-4 text-[14px] font-medium text-foreground">{p.navTitle}</span>
                    <span className="mt-1 line-clamp-2 text-[13px] leading-[1.55] text-muted-foreground">{p.description}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* -- Everything ----------------------------------------------- */}
        <section aria-labelledby="everything" className="mt-20 lg:mt-24">
          <SectionLabel id="everything" index="04">
            Every page
          </SectionLabel>
          <div className="mt-5 space-y-3">
            {products.map((product) => {
              const meta = PRODUCT_META[product.id];
              const groups = product.tabs.flatMap((t) => t.groups.map((g) => ({ ...g, tab: product.tabs.length > 1 ? t.name : null })));
              const count = groups.reduce((n, g) => n + g.pages.length, 0);
              return (
                <div key={product.id} className="rounded-[14px] border border-border">
                  <div className="flex items-center gap-2.5 border-b border-border px-5 py-3.5">
                    <ProductGlyph id={product.id} className="size-4 text-muted-foreground" />
                    <Link href={product.href} className="text-[14px] font-medium text-foreground hover:underline hover:underline-offset-4">
                      {product.name}
                    </Link>
                    {meta ? <span className="text-[12.5px] text-muted-foreground">{meta.tag}</span> : null}
                    <span className="ml-auto text-[12px] tabular-nums text-muted-foreground">{count} pages</span>
                  </div>
                  <div className="grid gap-x-8 gap-y-7 px-5 py-6 sm:grid-cols-2 lg:grid-cols-4">
                    {groups.map((group) => (
                      <div key={`${group.tab}-${group.name}`}>
                        <h3 className="text-[12.5px] font-medium text-foreground">
                          {group.name}
                          {group.tab && group.tab !== product.tabs[0]?.name ? (
                            <span className="font-normal text-muted-foreground"> · {group.tab}</span>
                          ) : null}
                        </h3>
                        <ul className="mt-2 space-y-0.5">
                          {group.pages.map((p) => (
                            <li key={p.slug}>
                              <Link
                                href={p.href}
                                className="block py-[3px] text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                              >
                                {p.navTitle}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <footer className="mt-20 flex flex-col gap-3 border-t border-border pt-6 text-[12.5px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            For agents: <a href="/mcp" className="text-foreground/80 hover:text-foreground">/mcp</a>,{" "}
            <a href="/skill.md" className="text-foreground/80 hover:text-foreground">/skill.md</a>,{" "}
            <a href="/llms.txt" className="text-foreground/80 hover:text-foreground">llms.txt</a>,{" "}
            <a href="/llms-index.json" className="text-foreground/80 hover:text-foreground">llms-index.json</a>, and any page plus{" "}
            <code className="font-mono text-[12px] text-foreground/80">.md</code>.
          </p>
          <p className="flex gap-4">
            <a href="https://caveman.so" className="hover:text-foreground">caveman.so</a>
            <a href="https://github.com/caveman-ai" className="hover:text-foreground">GitHub</a>
            <a href="mailto:contact@caveman.so" className="hover:text-foreground">contact@caveman.so</a>
          </p>
        </footer>
      </main>
    </Panel>
  );
}

function SectionLabel({ id, index, children }: { id: string; index: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-3 border-t border-border pt-4">
      <span className="font-mono text-[11.5px] tabular-nums text-muted-foreground">{index}</span>
      <h2 id={id} className="text-[15px] font-medium text-foreground">
        {children}
      </h2>
    </div>
  );
}
