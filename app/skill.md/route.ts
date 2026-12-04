import { buildSkillMarkdown } from "@/lib/skill";

export const dynamic = "force-static";

export function GET() {
  return new Response(buildSkillMarkdown(), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
