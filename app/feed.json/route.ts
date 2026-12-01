import {
  SITE_INFO,
  absoluteUrl,
  getPostModifiedIso,
  getSortedPosts,
  parsePostDateToIso,
  readBlogMarkdownRaw,
} from "@/lib/site-data";

export const dynamic = "force-static";

/** JSON Feed 1.1 (https://jsonfeed.org/version/1.1) with full Markdown bodies. */
export async function GET() {
  const posts = getSortedPosts();
  const bodies = await Promise.all(
    posts.map((post) => readBlogMarkdownRaw(post.slug)),
  );

  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: "Appibara Blog",
    home_page_url: `${SITE_INFO.url}/blog`,
    feed_url: `${SITE_INFO.url}/feed.json`,
    description:
      "Insights on Calm Technology, UI/UX craftsmanship, SaaS architecture, and mobile app engineering from the Appibara team.",
    icon: SITE_INFO.logo,
    language: "en",
    authors: [{ name: SITE_INFO.alternateName, url: SITE_INFO.url }],
    items: posts.map((post, index) => {
      const url = `${SITE_INFO.url}/blog/${post.slug}`;
      return {
        id: url,
        url,
        external_url: `${url}.md`,
        title: post.title,
        summary: post.excerpt,
        content_text: bodies[index] ?? post.excerpt,
        ...(post.imageUrl ? { image: absoluteUrl(post.imageUrl) } : {}),
        date_published: `${parsePostDateToIso(post.date)}T09:00:00Z`,
        date_modified: `${getPostModifiedIso(post)}T09:00:00Z`,
        authors: [{ name: post.author }],
        tags: [post.categoryLabel],
      };
    }),
  };

  return new Response(JSON.stringify(feed, null, 2), {
    headers: {
      "Content-Type": "application/feed+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
