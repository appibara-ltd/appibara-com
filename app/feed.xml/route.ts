import {
  SITE_INFO,
  absoluteUrl,
  getLatestPostIso,
  getSortedPosts,
  parsePostDateToIso,
} from "@/lib/site-data";

export const dynamic = "force-static";

const BLOG_TITLE = "Appibara Blog";
const BLOG_DESCRIPTION =
  "Insights on Calm Technology, UI/UX craftsmanship, SaaS architecture, and mobile app engineering from the Appibara team.";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(isoDate: string): string {
  return new Date(`${isoDate}T09:00:00Z`).toUTCString();
}

export function GET() {
  const posts = getSortedPosts();
  const feedUrl = `${SITE_INFO.url}/feed.xml`;
  const latest = getLatestPostIso();

  const items = posts.map((post) => {
    const url = `${SITE_INFO.url}/blog/${post.slug}`;
    return [
      "    <item>",
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${toRfc822(parsePostDateToIso(post.date))}</pubDate>`,
      `      <description>${escapeXml(post.excerpt)}</description>`,
      `      <category>${escapeXml(post.categoryLabel)}</category>`,
      `      <dc:creator>${escapeXml(post.author)}</dc:creator>`,
      `      <atom:link rel="alternate" type="text/markdown" href="${url}.md"/>`,
      post.imageUrl
        ? `      <media:content url="${escapeXml(absoluteUrl(post.imageUrl))}" medium="image"/>`
        : null,
      "    </item>",
    ]
      .filter(Boolean)
      .join("\n");
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">',
    "  <channel>",
    `    <title>${BLOG_TITLE}</title>`,
    `    <link>${SITE_INFO.url}/blog</link>`,
    `    <description>${escapeXml(BLOG_DESCRIPTION)}</description>`,
    "    <language>en</language>",
    latest ? `    <lastBuildDate>${toRfc822(latest)}</lastBuildDate>` : null,
    `    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>`,
    "    <image>",
    `      <url>${SITE_INFO.logo}</url>`,
    `      <title>${BLOG_TITLE}</title>`,
    `      <link>${SITE_INFO.url}/blog</link>`,
    "    </image>",
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ]
    .filter((line) => line !== null)
    .join("\n");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
