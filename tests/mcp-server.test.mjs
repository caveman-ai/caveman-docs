import test from 'node:test';
import assert from 'node:assert/strict';
import { handleMcpRpc, searchDocs } from '../lib/mcp-server.ts';

const PAGES = [
  {
    slug: 'code/chiefs',
    href: '/code/chiefs',
    file: 'code/chiefs.mdx',
    title: 'Chiefs: Mission-Driven Coordinators in Caveman Code',
    navTitle: 'Chiefs',
    description: 'Hand ongoing missions to Chiefs with deterministic routing and a 10-state board.',
    product: 'code',
    tab: null,
    group: 'App & Features',
    headings: [{ id: 'the-10-state-board-and-queue', text: 'The 10-state board and Queue', depth: 2 }],
    updated: undefined,
  },
  {
    slug: 'agent/declarative-agents',
    href: '/agent/declarative-agents',
    file: 'agent/declarative-agents.mdx',
    title: 'Declarative Agents: Plan, Diff, Deploy, and Rollback',
    navTitle: 'Declarative Agents',
    description: 'Author AGENT.md folders, compile SHA-256 manifests, diff connectors, and deploy.',
    product: 'agent-sdk',
    tab: null,
    group: 'Build Agents',
    headings: [{ id: 'plan-diff-apply-and-roll-back', text: 'Plan, diff, apply, and roll back', depth: 2 }],
    updated: undefined,
  },
];

const BODIES = {
  '/code/chiefs': 'Chiefs group into folders and stream messenger bubbles.',
  '/agent/declarative-agents': 'Run cvm deploy --dry-run to preview an immutable revision.',
};

const SOURCE = {
  siteUrl: 'https://docs.caveman.so',
  getProducts: () => [
    { id: 'code', name: 'Caveman Code', description: 'Coding agent app', icon: 'code', href: '/code', tabs: [{ name: null, href: '/code', groups: [{ name: 'App & Features', pages: [PAGES[0]] }] }] },
    { id: 'agent-sdk', name: 'Caveman Agent SDK', description: 'Agent SDK', icon: 'cpu', href: '/agent', tabs: [{ name: null, href: '/agent', groups: [{ name: 'Build Agents', pages: [PAGES[1]] }] }] },
  ],
  getPages: () => PAGES,
  getPageByHref: (href) => PAGES.find((p) => p.href === href),
  readPageSource: (p) => BODIES[p.href] ?? '',
  rawPage: (p) => `# ${p.title}\n\n${BODIES[p.href] ?? ''}`,
  skillMarkdown: () => '# Caveman Documentation Skill',
};

test('MCP initialize and tools/list return expected protocol metadata', () => {
  const init = handleMcpRpc(SOURCE, { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } });
  assert.equal(init.result.serverInfo.name, 'caveman-docs');
  assert.equal(init.result.protocolVersion, '2025-03-26');

  const tools = handleMcpRpc(SOURCE, { jsonrpc: '2.0', id: 2, method: 'tools/list' });
  const names = tools.result.tools.map((t) => t.name);
  assert.deepEqual(names, ['search_docs', 'read_page', 'list_pages', 'get_quickstart']);
});

test('MCP search_docs and read_page return ranked results and Markdown twins', () => {
  const hits = searchDocs(SOURCE, 'Chiefs messenger', 'code', 5);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].path, '/code/chiefs');

  const searchRes = handleMcpRpc(SOURCE, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'search_docs', arguments: { query: 'dry-run' } } });
  assert.match(searchRes.result.content[0].text, /Declarative Agents/);

  const pageRes = handleMcpRpc(SOURCE, { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'read_page', arguments: { path: 'https://docs.caveman.so/code/chiefs.md' } } });
  assert.match(pageRes.result.content[0].text, /Chiefs group into folders/);
});

test('MCP notifications return null and unknown methods return -32601', () => {
  assert.equal(handleMcpRpc(SOURCE, { jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  const bad = handleMcpRpc(SOURCE, { jsonrpc: '2.0', id: 9, method: 'nope/method' });
  assert.equal(bad.error.code, -32601);
});
