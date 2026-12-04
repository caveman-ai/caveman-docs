import "server-only";
import { getProducts } from "@/lib/content";
import { SITE } from "@/lib/site";

/* ==========================================================================
 *  Root /skill.md — agent capability and documentation discovery file.
 *  Follows the open skill.md convention so coding agents (Claude Code, Codex,
 *  Cursor, Caveman Code) can learn how to query docs.caveman.so and operate
 *  Caveman Cloud, Caveman Code, Agent SDK, and local tools in a single fetch.
 * ======================================================================== */

export function buildSkillMarkdown(): string {
  const products = getProducts();
  const productLines = products.map((p) => {
    const count = p.tabs.reduce((sum, t) => sum + t.groups.reduce((gSum, g) => gSum + g.pages.length, 0), 0);
    return `- **${p.name}** (${SITE.url}${p.href}.md, ${count} pages): ${p.description}`;
  });

  return [
    "---",
    "name: caveman-docs",
    "description: Query Caveman Cloud, Caveman Code, Caveman Agent SDK (Harness v4), and Caveman CLI documentation via MCP or clean Markdown twins.",
    `url: ${SITE.url}`,
    `mcp: ${SITE.url}/mcp`,
    "---",
    "",
    "# Caveman Documentation Skill",
    "",
    "Use this skill whenever you need accurate commands, TypeScript/Python/Go SDK signatures, `AGENT.md` frontmatter keys, Harness v4 loadouts, Caveman Code workflows, or Caveman Cloud API operations.",
    "",
    "## Connect via MCP (recommended)",
    "",
    `Streamable HTTP endpoint: \`${SITE.url}/mcp\``,
    "",
    "Exposed MCP tools:",
    "",
    "- `search_docs(query, product?, limit?)`: ranked full-text search across all four Caveman products.",
    "- `read_page(path)`: returns the exact Markdown twin of any page (e.g. `/agent/declarative-agents`, `/code/chiefs`, `/cli/cvm`).",
    "- `list_pages(product?)`: lists every product, group, and page path.",
    "- `get_quickstart(topic)`: returns verified setup commands for `cloud`, `agent-sdk`, `declarative-agents`, `code`, `sandboxes`, or `caveman`.",
    "",
    "Register in Claude Code or Codex:",
    "",
    "```bash",
    `claude mcp add --transport http caveman-docs ${SITE.url}/mcp`,
    `codex mcp add caveman-docs --url ${SITE.url}/mcp`,
    "```",
    "",
    "## Direct HTTP Markdown access (no MCP required)",
    "",
    `- Reading index: \`${SITE.url}/llms.txt\``,
    `- Structured routing index (headings & anchors): \`${SITE.url}/llms-index.json\``,
    `- Full documentation bundle: \`${SITE.url}/llms-full.txt\``,
    "- Any single page as Markdown: append `.md` to the URL or send `Accept: text/markdown`.",
    "",
    "## Products covered",
    "",
    ...productLines,
    "",
    "## High-value entrypoints",
    "",
    `- Declarative agents (plan, diff, deploy, rollback): ${SITE.url}/agent/declarative-agents.md`,
    `- AGENT.md schema & deterministic builds: ${SITE.url}/agents/agent-md.md`,
    `- Harness v4 engine & loadouts: ${SITE.url}/agent/harness.md`,
    `- Running SDK agents on Caveman Cloud & Sandboxes: ${SITE.url}/agent/cloud-and-sandboxes.md`,
    `- Caveman Code Chiefs & mission routing: ${SITE.url}/code/chiefs.md`,
    `- Caveman Code guided PR review & worktrees: ${SITE.url}/code/review-and-workflows.md`,
    `- How Caveman Code uses our own stack: ${SITE.url}/code/how-it-uses-our-stack.md`,
    `- Connect your coding agent to Caveman Cloud (cvm setup): ${SITE.url}/guides/agent-native-setup.md`,
    `- cvm CLI complete reference: ${SITE.url}/cli/cvm.md`,
    "",
  ].join("\n");
}
