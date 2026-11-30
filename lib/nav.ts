/* The navigation as the browser sees it: plain data built on the server from
 * `docs.json` (see `getNav` in lib/content.ts) and handed to the sidebar and
 * search. Client-safe: no fs, no server-only imports. */

export interface NavLink {
  href: string;
  title: string;
}

export interface NavGroupData {
  name: string;
  pages: NavLink[];
}

export interface NavTabData {
  name: string | null;
  href: string;
  groups: NavGroupData[];
}

export interface NavProduct {
  id: string;
  name: string;
  description: string;
  icon: string;
  href: string;
  tabs: NavTabData[];
}

/* What docs.json cannot say: the one-word answer to "which product is this?"
 * shown beside every product name, and where that product lives outside the
 * docs. Keyed by product id (`docs.json` name minus "Caveman"). */
export const PRODUCT_META: Record<string, { tag: string; where: string; link: { label: string; href: string } }> = {
  cloud: {
    tag: "Hosted & VPC",
    where: "Agents, sandboxes, gateway & evals",
    link: { label: "Open console", href: "https://app.caveman.so" },
  },
  code: {
    tag: "Open source",
    where: "Desktop, CLI, Web & Cloud computers",
    link: { label: "GitHub", href: "https://github.com/caveman-ai/caveman-code" },
  },
  "agent-sdk": {
    tag: "Open source",
    where: "Harness v4 & TypeScript Agent SDK",
    link: { label: "GitHub", href: "https://github.com/caveman-ai/agent-sdk" },
  },
  caveman: {
    tag: "Open source",
    where: "Local skill, CLI, proxy & Engine",
    link: { label: "GitHub", href: "https://github.com/JuliusBrussee/caveman" },
  },
};

/** The product, tab and page a path belongs to, if it is a docs page. */
export function locate(nav: NavProduct[], pathname: string) {
  const path = pathname !== "/" ? pathname.replace(/\/$/, "") : pathname;
  for (const product of nav) {
    for (const tab of product.tabs) {
      for (const group of tab.groups) {
        if (group.pages.some((p) => p.href === path)) return { product, tab, group };
      }
    }
  }
  return null;
}
