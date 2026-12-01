import { BlogIndex } from "./BlogIndex";
import {
  ORGANIZATION_ID,
  SITE_INFO,
  WEBSITE_ID,
  getPostModifiedIso,
  getSortedPosts,
  parsePostDateToIso,
} from "@/lib/site-data";

const BLOG_DESCRIPTION =
  "Read thoughts and guides on Calm Technology, software engineering craftsmanship, B2B SaaS strategies, and mobile app design from the Appibara team.";

export default function BlogPage() {
  const blogUrl = `${SITE_INFO.url}/blog`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${blogUrl}#blog`,
        name: "Appibara Blog",
        url: blogUrl,
        description: BLOG_DESCRIPTION,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORGANIZATION_ID },
        blogPost: getSortedPosts().map((post) => ({
          "@type": "BlogPosting",
          "@id": `${blogUrl}/${post.slug}#article`,
          headline: post.title,
          url: `${blogUrl}/${post.slug}`,
          datePublished: parsePostDateToIso(post.date),
          dateModified: getPostModifiedIso(post),
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${blogUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_INFO.url },
          { "@type": "ListItem", position: 2, name: "Blog", item: blogUrl },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <BlogIndex />
    </>
  );
}
