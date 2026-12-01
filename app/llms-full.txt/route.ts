import { buildBlogArchive, buildHeader, buildStudioSection, LLMS_HEADERS } from "@/lib/llms";
import { SITE_INFO } from "@/lib/site-data";

export const dynamic = "force-static";

export async function GET() {
  const sections = [
    ...buildHeader("Complete Knowledge Base", [
      `- **Topic files:** ${SITE_INFO.url}/llms-studio.txt (studio, services, products), ${SITE_INFO.url}/llms-blog.txt (all articles)`,
    ]),
    ...buildStudioSection(),
    ...(await buildBlogArchive()),
  ];
  return new Response(sections.join("\n"), { headers: LLMS_HEADERS });
}
