/* ==========================================================================
 *  Streamable HTTP Model Context Protocol (MCP) server for docs.caveman.so.
 *
 *  Runs directly inside the Cloudflare Worker with zero filesystem access:
 *  every query reads from the build-time generated content index and Markdown
 *  mirror, so agents get the exact same text humans read.
 * ======================================================================== */

import type { DocPage, Product } from "@/lib/content";

export interface McpContentSource {
  siteUrl: string;
  getProducts: () => Product[];
  getPages: () => DocPage[];
  getPageByHref: (href: string) => DocPage | undefined;
  readPageSource: (page: DocPage) => string;
  rawPage: (page: DocPage) => string;
  skillMarkdown: () => string;
}

export interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

export const MCP_PROTOCOL_VERSION = "2025-03-26";

export const MCP_TOOLS = [
  {
    name: "search_docs",
    description:
      "Search Caveman documentation across Caveman Cloud, Caveman Code, Caveman Agent SDK (Harness), and Caveman local tools. Returns ranked pages, matching headings, excerpts, and Markdown URLs.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Keywords or question to search for (e.g. 'AGENT.md deploy', 'Chiefs', 'Caveman Gate', 'Firecracker sandbox').",
        },
        product: {
          type: "string",
          description: "Optional product filter: cloud, code, agent-sdk, or caveman.",
          enum: ["cloud", "code", "agent-sdk", "caveman"],
        },
        limit: {
          type: "integer",
          description: "Maximum results to return (1 to 20, default 8).",
          minimum: 1,
          maximum: 20,
        },
      },
      required: ["query"],
    },
  },
  {
    name: "read_page",
    description:
      "Fetch the full Markdown content of any Caveman docs page by path (e.g. '/agent/declarative-agents', '/code/chiefs', '/cli/cvm') or full URL.",
    inputSchema: {
      type: "object",
      properties: {
        path: {
          type: "string",
          description: "Page path or URL (with or without trailing .md).",
        },
      },
      required: ["path"],
    },
  },
  {
    name: "list_pages",
    description:
      "List all documentation pages organized by product and group, with canonical URLs and one-line descriptions.",
    inputSchema: {
      type: "object",
      properties: {
        product: {
          type: "string",
          description: "Optional product id filter: cloud, code, agent-sdk, or caveman.",
          enum: ["cloud", "code", "agent-sdk", "caveman"],
        },
      },
    },
  },
  {
    name: "get_quickstart",
    description:
      "Return exact setup commands and starter pages for a Caveman workflow: cloud, agent-sdk, declarative-agents, code, sandboxes, or caveman.",
    inputSchema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          enum: ["cloud", "agent-sdk", "declarative-agents", "code", "sandboxes", "caveman"],
          description: "Workflow to get quickstart commands for.",
        },
      },
      required: ["topic"],
    },
  },
] as const;

const QUICKSTARTS: Record<string, string> = {
  cloud: [
    "# Caveman Cloud Quickstart",
    "",
    "```bash",
    "# Connect Claude Code, Codex, Cursor, VS Code, Windsurf, Gemini CLI, OpenCode, or Caveman Code",
    "npx -y @caveman-ai/cloud setup",
    "",
    "# Or sign in from the terminal and verify status",
    "cvm login",
    "cvm auth status",
    "```",
    "",
    "Key pages: /cloud, /quickstart, /guides/agent-native-setup, /cli/cvm",
  ].join("\n"),
  "agent-sdk": [
    "# Caveman Agent SDK & Harness Quickstart",
    "",
    "```bash",
    "npm install @caveman-ai/agent",
    "# Or scaffold a starter project:",
    "npm create @caveman-ai/agent",
    "```",
    "",
    "```ts",
    'import { defineAgent, runInProcess, tool } from "@caveman-ai/agent";',
    "",
    "const agent = defineAgent({",
    '  name: "triage",',
    '  instructions: "Answer concisely.",',
    '  computer: "none",',
    "});",
    'const res = await runInProcess({ agent, task: "Summarize status", model: "anthropic/claude-sonnet-4-6" });',
    "```",
    "",
    "Key pages: /agent, /agent/declarative-agents, /agent/harness, /agent/sessions-and-gates, /agent/cloud-and-sandboxes",
  ].join("\n"),
  "declarative-agents": [
    "# Declarative Agents (Plan, Diff, Deploy, Rollback)",
    "",
    "```bash",
    "cvm agent init pr-reviewer ./my-agent",
    "cvm agent build ./my-agent                 # deterministic SHA-256 agent.json",
    "cvm deploy ./my-agent --budget 2 --dry-run # preview exact revision plan",
    "cvm deploy ./my-agent --budget 2           # apply immutable revision",
    "cvm deployments revisions pr-reviewer",
    "cvm deployments rollback pr-reviewer 1",
    "```",
    "",
    "Key pages: /agent/declarative-agents, /agents/agent-md, /agents/deploy-and-run, /agents/connectors-and-secrets",
  ].join("\n"),
  code: [
    "# Caveman Code Quickstart",
    "",
    "```bash",
    "# Download Caveman Code for macOS at https://caveman.so/download, or use https://app.caveman.so",
    "# After enabling the bundled CLI from Desktop:",
    "caveman-code chat",
    "caveman-code mcp",
    "caveman-code trace",
    "```",
    "",
    "Key pages: /code, /code/chiefs, /code/review-and-workflows, /code/how-it-uses-our-stack, /code/cloud-computers",
  ].join("\n"),
  sandboxes: [
    "# Firecracker Sandboxes Quickstart",
    "",
    "```bash",
    "# Invite-only preview on hosted Cloud (requires CAVE_TOKEN with code:run scope)",
    "cvm sandbox create --name scratch --size 2cpu-4gb --sleep-after 10m",
    "cvm sandbox exec SANDBOX_ID -- uname -a",
    "cvm sandbox snapshot SANDBOX_ID --name clean",
    "cvm sandbox sleep SANDBOX_ID",
    "```",
    "",
    "Key pages: /sandboxes/overview, /sandboxes/cli-and-sdks, /agent/cloud-and-sandboxes",
  ].join("\n"),
  caveman: [
    "# Caveman Local Efficiency Tools Quickstart",
    "",
    "```bash",
    "# Shorter answers: the skill",
    "npx skills add JuliusBrussee/caveman -g",
    "",
    "# Smaller inputs: the CLI and local proxy",
    "npm install -g @caveman-ai/cli",
    "caveman setup --install",
    "```",
    "",
    "Key pages: /caveman, /caveman/quickstart, /caveman/skills, /caveman/engine, /caveman/benchmarks",
  ].join("\n"),
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9._/-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

function makeExcerpt(body: string, terms: string[]): string {
  const plain = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return "";
  const lower = plain.toLowerCase();
  let bestIndex = -1;
  for (const term of terms) {
    const idx = lower.indexOf(term);
    if (idx !== -1 && (bestIndex === -1 || idx < bestIndex)) bestIndex = idx;
  }
  const start = bestIndex > 40 ? bestIndex - 40 : 0;
  const slice = plain.slice(start, start + 220).trim();
  return `${start > 0 ? "..." : ""}${slice}${start + 220 < plain.length ? "..." : ""}`;
}

function normalizePath(raw: string, siteUrl: string): string {
  let value = raw.trim();
  if (value.startsWith(siteUrl)) value = value.slice(siteUrl.length);
  if (/^https?:\/\//i.test(value)) {
    try {
      value = new URL(value).pathname;
    } catch {
      // keep raw value
    }
  }
  value = value.split("#")[0]?.split("?")[0] ?? "";
  if (value.endsWith(".md")) value = value.slice(0, -3);
  if (!value.startsWith("/")) value = `/${value}`;
  if (value.length > 1) value = value.replace(/\/$/, "");
  if (value === "/index") return "/cloud";
  return value;
}

export function searchDocs(source: McpContentSource, query: string, product?: string, limit = 8) {
  const terms = tokenize(query);
  const capped = Math.max(1, Math.min(20, limit));
  const pages = source.getPages().filter((p) => !product || p.product === product);
  const phrase = query.trim().toLowerCase();

  const scored = pages
    .map((page) => {
      const title = page.title.toLowerCase();
      const nav = page.navTitle.toLowerCase();
      const desc = page.description.toLowerCase();
      const body = source.readPageSource(page).toLowerCase();
      const headingHits: string[] = [];

      let score = 0;
      if (phrase && (title.includes(phrase) || nav.includes(phrase))) score += 20;
      if (phrase && desc.includes(phrase)) score += 10;
      if (phrase && body.includes(phrase)) score += 6;

      for (const h of page.headings) {
        const hl = h.text.toLowerCase();
        if (phrase && hl.includes(phrase)) {
          score += 12;
          headingHits.push(`${h.text} (#${h.id})`);
        } else if (terms.some((t) => hl.includes(t))) {
          score += 5;
          headingHits.push(`${h.text} (#${h.id})`);
        }
      }

      for (const term of terms) {
        if (title.includes(term)) score += 8;
        if (nav.includes(term)) score += 6;
        if (desc.includes(term)) score += 4;
        if (page.href.toLowerCase().includes(term)) score += 5;
        if (body.includes(term)) score += 2;
      }

      return { page, score, headingHits: headingHits.slice(0, 4) };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, capped);

  return scored.map(({ page, headingHits }) => ({
    title: page.title,
    product: page.product,
    group: page.group,
    path: page.href,
    url: `${source.siteUrl}${page.href}`,
    markdownUrl: `${source.siteUrl}${page.href}.md`,
    description: page.description,
    matchingHeadings: headingHits,
    excerpt: makeExcerpt(source.readPageSource(page), terms),
  }));
}

export function handleMcpRpc(source: McpContentSource, req: JsonRpcRequest): JsonRpcResponse | null {
  const id = req.id ?? null;
  if (!req || req.jsonrpc !== "2.0" || typeof req.method !== "string") {
    return { jsonrpc: "2.0", id, error: { code: -32600, message: "Invalid JSON-RPC 2.0 request." } };
  }

  // Notifications have no id and require no JSON-RPC response body.
  if (req.method.startsWith("notifications/")) return null;

  switch (req.method) {
    case "initialize": {
      const requestedVersion = typeof req.params?.protocolVersion === "string" ? req.params.protocolVersion : MCP_PROTOCOL_VERSION;
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: requestedVersion,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
          },
          serverInfo: {
            name: "caveman-docs",
            version: "1.0.0",
          },
          instructions:
            "Use search_docs to find Caveman Cloud, Caveman Code, Caveman Agent SDK (Harness), and Caveman CLI docs, then read_page to fetch exact Markdown with commands and schemas.",
        },
      };
    }

    case "ping":
      return { jsonrpc: "2.0", id, result: {} };

    case "tools/list":
      return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };

    case "tools/call": {
      const name = typeof req.params?.name === "string" ? req.params.name : "";
      const args = (req.params?.arguments ?? {}) as Record<string, unknown>;

      if (name === "search_docs") {
        const query = typeof args.query === "string" ? args.query.trim() : "";
        if (!query) {
          return {
            jsonrpc: "2.0",
            id,
            result: { isError: true, content: [{ type: "text", text: "Missing required argument: query." }] },
          };
        }
        const product = typeof args.product === "string" ? args.product : undefined;
        const limit = typeof args.limit === "number" ? args.limit : 8;
        const hits = searchDocs(source, query, product, limit);
        const text =
          hits.length === 0
            ? `No pages matched "${query}". Try list_pages to browse all available topics.`
            : hits
                .map(
                  (h, i) =>
                    `${i + 1}. **${h.title}** (${h.product} / ${h.group})\n   Path: ${h.path} | Markdown: ${h.markdownUrl}\n   ${h.description}${
                      h.matchingHeadings.length ? `\n   Sections: ${h.matchingHeadings.join(", ")}` : ""
                    }${h.excerpt ? `\n   Excerpt: ${h.excerpt}` : ""}`,
                )
                .join("\n\n");
        return {
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text }], structuredContent: { query, results: hits } },
        };
      }

      if (name === "read_page") {
        const rawPath = typeof args.path === "string" ? args.path : "";
        if (!rawPath.trim()) {
          return {
            jsonrpc: "2.0",
            id,
            result: { isError: true, content: [{ type: "text", text: "Missing required argument: path." }] },
          };
        }
        const normalized = normalizePath(rawPath, source.siteUrl);
        const page = source.getPageByHref(normalized);
        if (!page) {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{ type: "text", text: `Page not found for "${rawPath}" (normalized: "${normalized}"). Use search_docs or list_pages.` }],
            },
          };
        }
        return {
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text: source.rawPage(page) }] },
        };
      }

      if (name === "list_pages") {
        const productFilter = typeof args.product === "string" ? args.product : undefined;
        const products = source.getProducts().filter((p) => !productFilter || p.id === productFilter);
        const lines: string[] = [];
        for (const p of products) {
          lines.push(`## ${p.name} (id: ${p.id})`, p.description ? `${p.description}` : "");
          for (const t of p.tabs) {
            for (const g of t.groups) {
              lines.push(`### ${g.name}`);
              for (const pg of g.pages) {
                lines.push(`- ${pg.href} — ${pg.title}${pg.description ? `: ${pg.description}` : ""}`);
              }
            }
          }
          lines.push("");
        }
        return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: lines.join("\n").trim() }] } };
      }

      if (name === "get_quickstart") {
        const topic = typeof args.topic === "string" ? args.topic : "";
        const body = QUICKSTARTS[topic];
        if (!body) {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{ type: "text", text: `Unknown quickstart topic "${topic}". Choose one of: ${Object.keys(QUICKSTARTS).join(", ")}.` }],
            },
          };
        }
        return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: body }] } };
      }

      return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } };
    }

    case "resources/list": {
      const resources = [
        { uri: "caveman://docs/skill.md", name: "Caveman Docs Skill", mimeType: "text/markdown" },
        ...source.getPages().map((p) => ({
          uri: `caveman://docs${p.href}`,
          name: `${p.title} (${p.product})`,
          description: p.description,
          mimeType: "text/markdown",
        })),
      ];
      return { jsonrpc: "2.0", id, result: { resources } };
    }

    case "resources/read": {
      const uri = typeof req.params?.uri === "string" ? req.params.uri : "";
      if (uri === "caveman://docs/skill.md") {
        return {
          jsonrpc: "2.0",
          id,
          result: { contents: [{ uri, mimeType: "text/markdown", text: source.skillMarkdown() }] },
        };
      }
      if (uri.startsWith("caveman://docs/")) {
        const path = normalizePath(uri.slice("caveman://docs".length), source.siteUrl);
        const page = source.getPageByHref(path);
        if (page) {
          return {
            jsonrpc: "2.0",
            id,
            result: { contents: [{ uri, mimeType: "text/markdown", text: source.rawPage(page) }] },
          };
        }
      }
      return { jsonrpc: "2.0", id, error: { code: -32602, message: `Resource not found: ${uri}` } };
    }

    default:
      return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${req.method}` } };
  }
}
