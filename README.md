# Caveman Documentation (`caveman-ai/caveman-docs`)

Public documentation site serving [docs.caveman.so](https://docs.caveman.so),
`/llms.txt`, `/llms-index.json`, `/llms-full.txt`, and per-page `.md` mirrors.

Every page lives as Mintlify-format MDX indexed by [`docs.json`](docs.json), compiles at build time via `scripts/build-content.mjs`, passes the public boundary gate (`scripts/check-public.mjs`), and deploys to Cloudflare Workers via Vinext.

## Repository map (`caveman-docs`)

### Documentation content (`.mdx`, indexed by `docs.json`)

| Directory | Product / Surface | What lives here |
| --- | --- | --- |
| `index.mdx`, `quickstart.mdx`, `authentication.mdx`, `why-caveman.mdx` | Caveman Cloud | Landing introduction, 60-second multi-path quickstart, auth, and product overview |
| `templates/` | Caveman Cloud | Deployable `cvm agent init` templates (`ask`, `support-slack`, `pr-reviewer`, `researcher-drive`, `ts-tools`) |
| `agents/` | Caveman Cloud | `AGENT.md` format, deterministic builds, `cvm deploy`/`run`/rollbacks, Connectors, Secrets, Drives, Rooms, Apps, Listeners, Workflows |
| `sandboxes/` | Caveman Cloud | Zero-credential Firecracker sandboxes (`cvm sandbox`, TS/Python/Go SDKs; invite-only preview on hosted Cloud) |
| `cli/`, `sdks/`, `integrations/` | Caveman Cloud | Full `cvm` CLI reference, Cloud MCP server, official Cloud skills, TypeScript/Python/Go SDKs, provider & LiteLLM integrations |
| `guides/`, `concepts/`, `analytics/`, `governance/`, `solutions/` | Caveman Cloud | Agent-native setup, credits & model catalog, gateway optimizations, routing, traces, SQL, one-file `*.eval.json` CI gates, RBAC, security & role playbooks |
| `reference/` | Ecosystem & Cloud | [`repositories.mdx`](reference/repositories.mdx) (public repo & package map), glossary, FAQ, troubleshooting |
| `code/` | Caveman Code | macOS Desktop and Web app, bundled CLI, shared local daemon, Cloud computers, isolated MCP & plugins |
| `agent/` | Caveman Agent SDK | `@caveman-ai/agent`, Harness (`@caveman-ai/harness`), Caveman Gates & Sensors, 30 fail-closed graders (`@caveman-ai/evals`), Session Protocol v1 |
| `caveman/` | Caveman (Local) | Open-source response skill, `@caveman-ai/cli`, local proxy, compression engine, CCR recovery, `cavemem`, shrink, browse, middleware, benchmarks |

### Site code & build pipeline

| Path | Role |
| --- | --- |
| `docs.json` | Single source of truth for products, tabs, sidebar groups, and page order |
| `app/` | Next.js / Vinext App Router: homepage (`app/page.tsx`), MDX page route (`app/[...slug]/page.tsx`), `.md` twin handler (`app/raw/[[...slug]]/route.ts`), `/llms.txt`, `/llms-index.json`, `/llms-full.txt`, `/og`, `/sitemap.xml` |
| `components/` | Sidebar, search (`⌘K`), page frame, Mintlify MDX blocks (`components/mdx/`), JSON-LD schema |
| `lib/` | Content loader (`content.ts`), nav metadata (`nav.ts`), MDX plugins (`mdx-plugins.mjs`), Markdown mirror compiler (`markdown-source.ts`, `raw-page.ts`) |
| `content/` | Public capability manifest & private-id denylist (`capabilities.public.json`, `external-capabilities.json`) |
| `scripts/` | Content compiler (`build-content.mjs`), public-boundary & link gate (`check-public.mjs`), end-to-end site checker (`check-site.mjs`), multi-repo aggregator (`aggregate-docs.mjs`), capability sync (`sync-capabilities.mjs`) |
| `tests/` | Markdown mirror fidelity tests, middleware example checks, capability sync guard tests |

## Upstream public repositories

| Product | Public repository | License | Docs section |
| --- | --- | --- | --- |
| Cloud CLI, SDKs & Skills | [`caveman-ai/cloud-sdk`](https://github.com/caveman-ai/cloud-sdk) | Apache-2.0 / MIT | `/cli/cvm`, `/sdks/*`, `/sandboxes/*` |
| Caveman Code | [`caveman-ai/caveman-code`](https://github.com/caveman-ai/caveman-code) | Apache-2.0 | `/code` |
| Caveman Agent SDK & Harness | [`caveman-ai/agent-sdk`](https://github.com/caveman-ai/agent-sdk) | Apache-2.0 / MIT | `/agent` |
| Caveman (Local Efficiency Stack) | [`JuliusBrussee/caveman`](https://github.com/JuliusBrussee/caveman) | Apache-2.0 | `/caveman` |
| Standalone OSS Tools | [`caveman-ai/blocks`](https://github.com/caveman-ai/blocks), [`caveman-ai/trim-1`](https://github.com/caveman-ai/trim-1), [`JuliusBrussee/caveman-browse`](https://github.com/JuliusBrussee/caveman-browse) | Open source / Apache-2.0 | `/reference/repositories` |

## Run locally

Node 22+ required.

```bash
npm install
npm run dev           # compiles content and starts Vite dev server on http://localhost:3010
npm run check:public  # verifies links, anchors, and public/private boundary
npm run lint          # content build + Next typegen + tsc --noEmit
npm test              # node --test tests/*.test.mjs
npm run build         # content + check:public + Cloudflare Worker build
node scripts/check-site.mjs http://127.0.0.1:3010  # end-to-end verification against running site
```

## Repository guide

- [`AGENTS.md`](AGENTS.md) (`CLAUDE.md` is a symlink to it): full architecture, URL rules, MDX conventions, and verification steps.
- [`CONTRIBUTING.md`](CONTRIBUTING.md): how to propose documentation updates.
- [`SECURITY.md`](SECURITY.md): how to report security or accidental private-data exposure issues.
- [`LICENSE`](LICENSE): MIT.
