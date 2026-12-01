import { readFile } from "node:fs/promises";
import path from "node:path";
import type { MetadataRoute } from "next";
import { MARKDOWN_PAGES } from "@/lib/markdown-pages";
import {
  SITE_INFO,
  absoluteUrl,
  getLatestPostIso,
  getPostModifiedIso,
  getSortedPosts,
  parseDocumentDate,
  readMarkdownFile,
} from "@/lib/site-data";

type Entry = MetadataRoute.Sitemap[number];

async function readIconsGeneratedAt(): Promise<string | undefined> {
  try {
    const raw = await readFile(
      path.join(process.cwd(), "public", "icons-data", "manifest.json"),
      "utf8",
    );
    const generatedAt = (JSON.parse(raw) as { generatedAt?: string }).generatedAt;
    return generatedAt || undefined;
  } catch {
    return undefined;
  }
}

/**
 * lastModified is only set when we know a real date. Stamping every URL with
 * the build time teaches crawlers to ignore lastmod altogether.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_INFO.url;
  const latestPost = getLatestPostIso();
  const iconsGeneratedAt = await readIconsGeneratedAt();

  const coreRoutes: Entry[] = [
    {
      url: baseUrl,
      lastModified: latestPost || undefined,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: latestPost || undefined,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/icons`,
      lastModified: iconsGeneratedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/case-closed`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privashot`,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  const legalRoutes: Entry[] = await Promise.all(
    MARKDOWN_PAGES.map(async (page) => {
      const content = await readMarkdownFile(page.file);
      const date = content ? parseDocumentDate(content) : null;
      return {
        url: `${baseUrl}${page.htmlPath}`,
        lastModified: date ?? undefined,
        changeFrequency: "yearly" as const,
        priority: 0.2,
      };
    }),
  );

  const blogRoutes: Entry[] = getSortedPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: getPostModifiedIso(post),
    changeFrequency: "monthly",
    priority: 0.8,
    ...(post.imageUrl ? { images: [absoluteUrl(post.imageUrl)] } : {}),
  }));

  return [...coreRoutes, ...blogRoutes, ...legalRoutes];
}
