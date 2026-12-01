import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/Footer";
import { MotionSection } from "@/components/MotionSection";
import { Card } from "@/components/Card";
import { Pill } from "@/components/Pill";
import { MarkdownViewer } from "@/components/MarkdownViewer";
import { getPostBySlug, POSTS } from "@/lib/blog";
import {
  ORGANIZATION_ID,
  SITE_INFO,
  WEBSITE_ID,
  absoluteUrl,
  formatFaqMarkdown,
  getPostModifiedIso,
  parsePostDateToIso,
} from "@/lib/site-data";
import { DuoIcon, DUO_ICONS } from "@/components/DuoIcon";
import { promises as fs } from "fs";
import path from "path";

async function getPostMarkdownContent(slug: string): Promise<string> {
  const filePath = path.join(process.cwd(), "markdown", "blog", `${slug}.md`);
  try {
    let content = await fs.readFile(filePath, "utf8");
    content = content.trim();
    // Strip leading H1 title line to avoid double rendering (since it's already rendered in the page template)
    content = content.replace(/^#\s+.*(?:\r?\n)+/, "");
    return content;
  } catch (error) {
    console.error(`Error reading markdown for slug ${slug}:`, error);
    return "The content for this blog post could not be loaded.";
  }
}

export async function generateStaticParams() {
  return POSTS.map((post) => ({
    slug: post.slug,
  }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return {
      title: "Post Not Found | Appibara Blog",
    };
  }
  const base = pageMetadata({
    title: `${post.title} | Appibara Blog`,
    description: post.excerpt,
    path: `/blog/${slug}`,
    markdownPath: `/blog/${slug}.md`,
    type: "article",
    images: post.imageUrl ? [{ url: post.imageUrl, alt: post.title }] : undefined,
  });
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      title: post.title,
      publishedTime: parsePostDateToIso(post.date),
      modifiedTime: getPostModifiedIso(post),
      authors: [post.author],
      section: post.categoryLabel,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const faqMarkdown = formatFaqMarkdown(post);
  const articleMarkdown = await getPostMarkdownContent(slug);
  // The FAQ is rendered as part of the article so the visible text matches
  // the FAQPage structured data exactly.
  const markdownContent = faqMarkdown.length > 0
    ? `${articleMarkdown}\n\n${faqMarkdown.join("\n")}`
    : articleMarkdown;
  const isoDate = parsePostDateToIso(post.date);
  const modifiedIso = getPostModifiedIso(post);
  const wordCount = articleMarkdown.split(/\s+/).filter(Boolean).length;
  const postUrl = `${SITE_INFO.url}/blog/${post.slug}`;
  const markdownUrl = `${SITE_INFO.url}/blog/${post.slug}.md`;
  const absoluteImage = post.imageUrl ? absoluteUrl(post.imageUrl) : SITE_INFO.logo;

  const blogPostingJsonLd = {
    "@type": "BlogPosting",
    "@id": `${postUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    datePublished: isoDate,
    dateModified: modifiedIso,
    articleSection: post.categoryLabel,
    wordCount,
    timeRequired: `PT${parseInt(post.readTime, 10) || 1}M`,
    inLanguage: "en",
    url: postUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
      isPartOf: { "@id": WEBSITE_ID },
      breadcrumb: { "@id": `${postUrl}#breadcrumb` },
    },
    isPartOf: { "@id": `${SITE_INFO.url}/blog#blog` },
    author: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: post.author,
    },
    publisher: {
      "@id": ORGANIZATION_ID,
    },
    image: absoluteImage,
    encoding: {
      "@type": "MediaObject",
      contentUrl: markdownUrl,
      encodingFormat: "text/markdown",
    },
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      blogPostingJsonLd,
      {
        "@type": "BreadcrumbList",
        "@id": `${postUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_INFO.url },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_INFO.url}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: postUrl },
        ],
      },
      ...(post.faq && post.faq.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${postUrl}#faq`,
              url: postUrl,
              isPartOf: { "@id": `${postUrl}#article` },
              mainEntity: post.faq.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            },
          ]
        : []),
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
      <main className="flex flex-col items-center font-audiowide pt-[120px] pb-16 min-h-[calc(100vh-105px)] w-full">
        <Header />

        <MotionSection className="flex flex-col items-center w-full max-w-[1200px] px-6 gap-6">
          {/* Back Button Link */}
          <div className="w-full flex justify-start mb-2">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-semibold font-nunito text-[var(--text-muted)] hover:text-[var(--brand-orange)] transition-colors cursor-pointer group"
            >
              <DuoIcon icon={DUO_ICONS.arrowLeft} className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Blog
            </Link>
          </div>

          {/* Main Card with Post Detail */}
          <Card className="flex flex-col gap-6 w-full p-6 md:p-12 border border-[var(--border-subtle)] overflow-hidden">
            {/* Header info */}
            <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6">
              <Pill>{post.categoryLabel}</Pill>

              <h1 className="text-3xl md:text-[40px] font-audiowide font-bold text-[var(--text-primary)] leading-tight">
                {post.title}
              </h1>

              {/* Meta information */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs md:text-sm text-[var(--text-muted)] font-nunito mt-2">
                <div className="flex items-center gap-1.5">
                  <DuoIcon icon={DUO_ICONS.calendar} className="w-4 h-4 text-[var(--brand-orange)]" />
                  <span>{post.date}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <DuoIcon icon={DUO_ICONS.clock} className="w-4 h-4 text-[var(--brand-blue-light)]" />
                  <span>{post.readTime}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <DuoIcon icon={DUO_ICONS.user} className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>{post.author}</span>
                </div>
              </div>
            </div>

            {/* Markdown Body Content */}
            <div className="w-full">
              <MarkdownViewer content={markdownContent} />
            </div>
          </Card>
        </MotionSection>
      </main>
      <Footer />
    </>
  );
}
