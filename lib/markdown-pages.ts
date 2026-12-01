/**
 * Registry of HTML pages whose content comes from a Markdown file in
 * /markdown. It drives page metadata, the sitemap, llms.txt, the `.md`
 * mirrors and `Accept: text/markdown` negotiation (next.config.ts).
 *
 * Keep this file free of "@/..." imports: next.config.ts imports it.
 */
export interface MarkdownPage {
  /** Canonical HTML path. */
  htmlPath: string;
  /** Public Markdown mirror path. */
  mdPath: string;
  /** File under /markdown. */
  file: string;
  title: string;
  description: string;
  /**
   * True when the `.md` URL is already served by its own route file (it may be
   * consumed by a mobile app, so its output must stay byte-for-byte the same).
   */
  hasOwnRoute?: boolean;
}

export const MARKDOWN_PAGES: readonly MarkdownPage[] = [
  {
    htmlPath: "/privacy-policy",
    mdPath: "/privacy-policy.md",
    file: "privacy-policy.md",
    title: "Privacy Policy | Appibara",
    description:
      "How Appibara LTD collects, uses and protects personal data on appibara.com and in its services.",
  },
  {
    htmlPath: "/terms-and-conditions",
    mdPath: "/terms-and-conditions.md",
    file: "terms-and-conditions.md",
    title: "Terms and Conditions | Appibara",
    description:
      "The terms that govern use of appibara.com and services provided by Appibara LTD.",
  },
  {
    htmlPath: "/cookie-policy",
    mdPath: "/cookie-policy.md",
    file: "cookie-policy.md",
    title: "Cookie Policy | Appibara",
    description:
      "Which cookies and similar technologies appibara.com uses, and how to control them.",
  },
  {
    htmlPath: "/projects/kokono/privacy-policy",
    mdPath: "/projects/kokono/privacy-policy.md",
    file: "kokono/privacy-policy.md",
    title: "KokoNo Privacy Policy | Appibara",
    description:
      "Privacy policy for KokoNo, Appibara's push notification gateway for webhooks, CI/CD and server alerts.",
    hasOwnRoute: true,
  },
  {
    htmlPath: "/projects/kokono/terms-conditions",
    mdPath: "/projects/kokono/terms-conditions.md",
    file: "kokono/terms-conditions.md",
    title: "KokoNo Terms and Conditions | Appibara",
    description:
      "Terms and conditions for using KokoNo, Appibara's push notification gateway.",
    hasOwnRoute: true,
  },
  {
    htmlPath: "/projects/selfymon/privacy-policy",
    mdPath: "/projects/selfymon/privacy-policy.md",
    file: "selfymon/privacy-policy.md",
    title: "SelfyMon Privacy Policy | Appibara",
    description: "Privacy policy for the SelfyMon mobile app by Appibara LTD.",
  },
  {
    htmlPath: "/projects/selfymon/terms-and-conditions",
    mdPath: "/projects/selfymon/terms-and-conditions.md",
    file: "selfymon/terms-and-conditions.md",
    title: "SelfyMon Terms and Conditions | Appibara",
    description:
      "Terms and conditions for using the SelfyMon mobile app by Appibara LTD.",
  },
] as const;

/** Internal route that serves mirrors without their own route file. */
export const MARKDOWN_PAGE_API_PREFIX = "/api/markdown/page";

export function getMarkdownPage(htmlPath: string): MarkdownPage {
  const page = MARKDOWN_PAGES.find((entry) => entry.htmlPath === htmlPath);
  if (!page) {
    throw new Error(`No Markdown page registered for ${htmlPath}`);
  }
  return page;
}

/** Where a request for this page's Markdown should be routed internally. */
export function markdownDestination(page: MarkdownPage): string {
  return page.hasOwnRoute
    ? page.mdPath
    : `${MARKDOWN_PAGE_API_PREFIX}${page.htmlPath}`;
}
