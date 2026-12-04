import { getProducts } from "@/lib/content";
import { linkLine } from "@/lib/raw-page";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

/* ==========================================================================
 *  llms.txt, in the shape the convention specifies: an H1, a blockquote
 *  summary, free prose for context, then H2 sections of Markdown link lists.
 *  One H2 per product, or one per tab when a product has several, with each
 *  group's pages under an H3. Every link is the page's Markdown twin.
 *
 *  Built from docs.json and each page's front matter, so a page added there
 *  appears here with no second edit.
 * ======================================================================== */

export function GET() {
  const lines: string[] = [
    "# Caveman",
    "",
    `> ${SITE.description}`,
    "",
    "This site documents four products in the Caveman ecosystem.",
    "",
    "- **Caveman Cloud**: Deploy durable agents from AGENT.md folders or containers, run zero-credential Firecracker sandboxes, share versioned Drives and Rooms, route models through one gateway with your own keys or unified credits, and grade changes with evals and honest evidence labels (measured, inferred, observed, verified). Operated from the `cvm` CLI (`@caveman-ai/cloud`), stdio or remote MCP, and TypeScript, Python, and Go SDKs.",
    "- **Caveman Code** (`caveman-ai/caveman-code`, Apache-2.0): Desktop, CLI (`@caveman-ai/code`), Web, and Mobile coding agent built on Harness v4 with first-class adapters for Claude Agent, Codex, Cursor, Pi, OpenCode, and ACP agents, plus persistent Firecracker Cloud computers.",
    "- **Caveman Agent SDK** (`caveman-ai/agent-sdk`, Apache-2.0 / MIT): Open-source Harness v4 engine (`@caveman-ai/harness`), high-level TypeScript SDK (`@caveman-ai/agent`), fail-closed Caveman Gates, Sensors, 30 fail-closed eval graders (`@caveman-ai/evals`), and Session Protocol v1 (`@caveman-ai/protocol`).",
    `- **Caveman** (${SITE.github}, Apache-2.0): Local-first response skill, \`@caveman-ai/cli\`, local loopback proxy, compression engine, durable memory (\`cavemem\`), output shrinker, and browser bridge. Runs on your machine with your keys and needs no account.`,
    "",
    "Fastest commands for coding agents:",
    "",
    "- Connect Claude Code, Codex, Cursor, VS Code, Windsurf, Gemini CLI, OpenCode, or Caveman Code: `npx -y @caveman-ai/cloud setup`",
    "- Headless zero-browser signup: `cvm signup --email you@company.com --accept-terms` then `cvm verify <OTP>`",
    "- Scaffold and deploy an agent template: `cvm agent init pr-reviewer ./my-agent && cvm deploy ./my-agent --budget 2`",
    "- Run one command in an isolated Firecracker sandbox: `cvm run-box --network none -- \"uname -a\"`",
    "",
    "How to read this site without HTML:",
    "",
    `- Connect your coding agent over Streamable HTTP MCP: ${SITE.url}/mcp (tools: search_docs, read_page, list_pages, get_quickstart).`,
    `- Read the agent discovery skill: ${SITE.url}/skill.md.`,
    "- Every link below is a page's Markdown twin. Drop the `.md` for the HTML page, or send `Accept: text/markdown` to the HTML URL.",
    `- ${SITE.url}/llms-full.txt is every page in one file.`,
    `- ${SITE.url}/llms-index.json is the routing index: every page with its headings and anchors.`,
    "",
  ];

  for (const product of getProducts()) {
    const tabbed = product.tabs.length > 1;
    for (const tab of product.tabs) {
      lines.push(`## ${tabbed && tab.name ? `${product.name}: ${tab.name}` : product.name}`, "");
      if (product.description) lines.push(`${product.description}.`, "");
      for (const group of tab.groups) {
        lines.push(`### ${group.name}`, "");
        lines.push(...group.pages.map(linkLine), "");
      }
    }
  }

  lines.push("## Optional", "");
  lines.push(`- [Caveman](${SITE.app}): the product site and pricing.`);
  lines.push(`- [Product index for machines](${SITE.app}/llms.txt): that site's own llms.txt.`);
  lines.push("- [Cloud SDK & CLI](https://github.com/caveman-ai/cloud-sdk): `cvm` CLI, TS/Python/Go SDKs, and Cloud skills.");
  lines.push("- [Agent SDK & Harness v4](https://github.com/caveman-ai/agent-sdk): open-source Harness v4 and `@caveman-ai/agent`.");
  lines.push("- [Caveman Code](https://github.com/caveman-ai/caveman-code): Desktop, CLI, Web, and Mobile coding agent.");
  lines.push(`- [Caveman local tools](${SITE.github}): open-source skill, CLI, proxy, and Engine.`);
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "access-control-allow-origin": "*",
    },
  });
}
