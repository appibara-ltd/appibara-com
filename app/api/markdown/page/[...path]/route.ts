import { MARKDOWN_PAGES } from "@/lib/markdown-pages";
import { SITE_INFO, readMarkdownFile } from "@/lib/site-data";

export const dynamic = "force-static";
export const dynamicParams = false;

const SERVED_PAGES = MARKDOWN_PAGES.filter((page) => !page.hasOwnRoute);

export function generateStaticParams() {
  return SERVED_PAGES.map((page) => ({
    path: page.htmlPath.split("/").filter(Boolean),
  }));
}

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { path } = await params;
  const htmlPath = `/${path.join("/")}`;
  const page = SERVED_PAGES.find((entry) => entry.htmlPath === htmlPath);
  const content = page ? await readMarkdownFile(page.file) : null;

  if (!page || content === null) {
    return new Response("Not Found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(`${content.trim()}\n`, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      Vary: "Accept",
      Link: `<${SITE_INFO.url}${page.htmlPath}>; rel="canonical"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
