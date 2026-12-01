import type { Metadata } from "next";

export const SITE_URL = "https://appibara.com";
export const SITE_NAME = "Appibara";
export const DEFAULT_OG_IMAGE = {
  url: "/og",
  width: 1200,
  height: 630,
  alt: "Appibara — UI/UX-focused software & design studio",
} as const;

interface PageMetadataInput {
  title: string;
  description: string;
  /** Site-relative canonical path, e.g. "/privacy-policy". */
  path: string;
  /** Site-relative path of the Markdown mirror, if one exists. */
  markdownPath?: string;
  type?: "website" | "article";
  images?: { url: string; width?: number; height?: number; alt?: string }[];
  robots?: Metadata["robots"];
}

/**
 * Builds a complete Metadata object. Next.js replaces (does not merge) nested
 * objects such as `openGraph` and `alternates` from parent layouts, so every
 * page that sets its own metadata should go through this helper to keep the
 * default OG image, site name and Markdown alternate.
 */
export function pageMetadata({
  title,
  description,
  path,
  markdownPath,
  type = "website",
  images,
  robots,
}: PageMetadataInput): Metadata {
  const ogImages = images && images.length > 0 ? images : [DEFAULT_OG_IMAGE];
  return {
    title,
    description,
    alternates: {
      canonical: path,
      ...(markdownPath ? { types: { "text/markdown": markdownPath } } : {}),
    },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_GB",
      title,
      description,
      url: `${SITE_URL}${path === "/" ? "" : path}`,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      site: "@AppibaraLTD",
      title,
      description,
      images: ogImages.map((image) => image.url),
    },
    ...(robots ? { robots } : {}),
  };
}
