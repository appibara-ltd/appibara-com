import { buildHeader, buildStudioSection, LLMS_HEADERS } from "@/lib/llms";
import { SITE_INFO } from "@/lib/site-data";

export const dynamic = "force-static";

export function GET() {
  const sections = [
    ...buildHeader("Studio, Services & Products", [
      `- **Articles:** ${SITE_INFO.url}/llms-blog.txt`,
      `- **Everything in one file:** ${SITE_INFO.url}/llms-full.txt`,
    ]),
    ...buildStudioSection(),
  ];
  return new Response(sections.join("\n"), { headers: LLMS_HEADERS });
}
