import { getPageByHref, getPages, getProducts, readPageSource } from "@/lib/content";
import { MCP_PROTOCOL_VERSION, MCP_TOOLS, handleMcpRpc, type JsonRpcRequest, type McpContentSource } from "@/lib/mcp-server";
import { rawPage } from "@/lib/raw-page";
import { SITE } from "@/lib/site";
import { buildSkillMarkdown } from "@/lib/skill";

const CORS_HEADERS: Record<string, string> = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, accept, mcp-session-id, mcp-protocol-version",
  "access-control-expose-headers": "mcp-protocol-version",
  "mcp-protocol-version": MCP_PROTOCOL_VERSION,
};

const source: McpContentSource = {
  siteUrl: SITE.url,
  getProducts,
  getPages,
  getPageByHref,
  readPageSource,
  rawPage,
  skillMarkdown: buildSkillMarkdown,
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export function GET() {
  return Response.json(
    {
      name: "caveman-docs",
      description: "Hosted Streamable HTTP MCP server for docs.caveman.so.",
      protocol: "mcp",
      protocolVersion: MCP_PROTOCOL_VERSION,
      transport: "streamable-http",
      endpoint: `${SITE.url}/mcp`,
      tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
      discovery: {
        skill: `${SITE.url}/skill.md`,
        llmsTxt: `${SITE.url}/llms.txt`,
        llmsIndex: `${SITE.url}/llms-index.json`,
      },
      install: {
        claudeCode: `claude mcp add --transport http caveman-docs ${SITE.url}/mcp`,
        codex: `codex mcp add caveman-docs --url ${SITE.url}/mcp`,
      },
    },
    { headers: { ...CORS_HEADERS, "cache-control": "public, max-age=0, s-maxage=3600" } },
  );
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error: expected valid JSON." } },
      { status: 400, headers: CORS_HEADERS },
    );
  }

  if (Array.isArray(payload)) {
    const responses = payload
      .map((item) => handleMcpRpc(source, item as JsonRpcRequest))
      .filter((item): item is NonNullable<typeof item> => item !== null);
    if (responses.length === 0) return new Response(null, { status: 202, headers: CORS_HEADERS });
    return Response.json(responses, { headers: CORS_HEADERS });
  }

  const response = handleMcpRpc(source, payload as JsonRpcRequest);
  if (response === null) return new Response(null, { status: 202, headers: CORS_HEADERS });
  return Response.json(response, { headers: CORS_HEADERS });
}
