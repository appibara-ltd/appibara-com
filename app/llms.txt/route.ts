import { NextResponse } from "next/server";
import {
  ADDITIONAL_APPS,
  PRODUCTS_CATALOG,
  SERVICES_DATA,
  SITE_INFO,
  TEAM_MEMBERS,
  getSortedPosts,
  parsePostDateToIso,
} from "@/lib/site-data";
import { MARKDOWN_PAGES } from "@/lib/markdown-pages";

export const dynamic = "force-static";

export function GET() {
  const posts = getSortedPosts();

  const lines: string[] = [
    `# ${SITE_INFO.name}`,
    "",
    `> ${SITE_INFO.description}`,
    "",
    `${SITE_INFO.name} is a ${SITE_INFO.tagline} based in ${SITE_INFO.address.addressLocality}, ${SITE_INFO.address.addressCountry}. We build calm, user-centric SaaS products, mobile applications, and developer tools.`,
    "",
    "## Studio & Contact",
    "",
    `- [Website](${SITE_INFO.url}): Official studio website and product showcase`,
    `- [Complete Knowledge Base (llms-full.txt)](${SITE_INFO.url}/llms-full.txt): Single-file Markdown dump containing all studio details, products, services, and full blog articles`,
    `- [Studio, Services & Products (llms-studio.txt)](${SITE_INFO.url}/llms-studio.txt): Company, team, services and product details only (small)`,
    `- [Blog Archive (llms-blog.txt)](${SITE_INFO.url}/llms-blog.txt): Every published article in full Markdown`,
    `- [Blog Index (Markdown)](${SITE_INFO.url}/blog.md): Machine-readable index of all published essays and engineering guides`,
    `- [XML Sitemap](${SITE_INFO.url}/sitemap.xml): Complete URL index for Appibara`,
    `- [RSS Feed](${SITE_INFO.url}/feed.xml) and [JSON Feed](${SITE_INFO.url}/feed.json): Latest blog posts (the JSON Feed includes full Markdown bodies)`,
    `- Markdown versions: append \`.md\` to any blog post, the blog index, the icons page or a policy page, or request any of those pages with \`Accept: text/markdown\``,
    `- Email: ${SITE_INFO.email} (typical response ${SITE_INFO.responseWindow})`,
    `- Registered office: ${SITE_INFO.address.streetAddress}, ${SITE_INFO.address.addressLocality}, ${SITE_INFO.address.postalCode}, ${SITE_INFO.address.addressCountry}`,
    `- [Company registration (${SITE_INFO.registration.register})](${SITE_INFO.registration.url}): ${SITE_INFO.registration.legalName}, registered in ${SITE_INFO.registration.jurisdiction}, company number ${SITE_INFO.registration.companyNumber}, incorporated ${SITE_INFO.registration.incorporatedOn}`,
    "",
    "## Leadership",
    "",
    ...TEAM_MEMBERS.map(
      (member) =>
        `- **${member.name}** (${member.role}): ${member.bio} ([LinkedIn](${member.linkedin}))`,
    ),
    "",
    "## Services",
    "",
    ...SERVICES_DATA.map(
      (service) =>
        `- **${service.name}** (${service.serviceType}): ${service.description} Key capabilities: ${service.features.join("; ")}.`,
    ),
    "",
    "## Products",
    "",
    ...PRODUCTS_CATALOG.map((product) => {
      const storeLinks = [
        product.appStoreUrl ? `[App Store](${product.appStoreUrl})` : null,
        product.playStoreUrl ? `[Google Play](${product.playStoreUrl})` : null,
        product.githubUrl ? `[GitHub](${product.githubUrl})` : null,
      ]
        .filter(Boolean)
        .join(", ");
      const openSourceLabel = product.isOpenSource
        ? product.license
          ? `Open Source (${product.license})`
          : "Open Source"
        : null;
      const metaParts = [openSourceLabel, storeLinks].filter(Boolean).join(", ");
      const summary =
        product.tagline === product.description
          ? product.tagline
          : `${product.tagline} ${product.description}`;
      const suffix = metaParts ? ` (${metaParts})` : "";
      return `- [${product.name}](${product.url}): ${product.category} — ${summary}${suffix}`;
    }),
    "",
    "## Additional Products & Apps",
    "",
    ...ADDITIONAL_APPS.map((item) =>
      item.notes
        ? `- [${item.name}](${item.url}): ${item.notes}`
        : `- [${item.name}](${item.url})`,
    ),
    "",
    `## Blog Articles (${posts.length} Posts in Markdown)`,
    "",
    ...posts.map(
      (post) =>
        `- [${post.title}](${SITE_INFO.url}/blog/${post.slug}.md): ${post.excerpt} (${post.categoryLabel}, ${parsePostDateToIso(post.date)})`,
    ),
    "",
    "## Optional",
    "",
    `- [Appibara Icons (Markdown)](${SITE_INFO.url}/icons.md): Overview of the dual-tone SVG icon library and its JSON data files`,
    ...MARKDOWN_PAGES.map(
      (page) =>
        `- [${page.title.replace(/ \| Appibara$/, "")}](${SITE_INFO.url}${page.mdPath}): ${page.description}`,
    ),
    `- [Case Closed Privacy Policy](${SITE_INFO.url}/case-closed/privacy-policy.md): Privacy policy for the Case Closed game`,
    `- [Case Closed Terms and Conditions](${SITE_INFO.url}/case-closed/terms-and-conditions.md): Terms for the Case Closed game`,
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      Vary: "Accept",
    },
  });
}
