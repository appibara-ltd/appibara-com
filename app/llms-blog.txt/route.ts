import { buildBlogArchive, buildHeader, LLMS_HEADERS } from "@/lib/llms";
import { SITE_INFO } from "@/lib/site-data";

export const dynamic = "force-static";

export async function GET() {
  const sections = [
    ...buildHeader("Blog Archive", [
      `- **Studio, services & products:** ${SITE_INFO.url}/llms-studio.txt`,
      `- **Everything in one file:** ${SITE_INFO.url}/llms-full.txt`,
    ]),
    ...(await buildBlogArchive()),
  ];
  return new Response(sections.join("\n"), { headers: LLMS_HEADERS });
}
