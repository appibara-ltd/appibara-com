#!/usr/bin/env node
/**
 * Crawls every URL in the sitemap and checks what search engines and AI
 * crawlers rely on. Exits 1 if anything is broken.
 *
 *   node scripts/check-seo.mjs                          # http://localhost:3000
 *   node scripts/check-seo.mjs --base http://localhost:3123
 *   node scripts/check-seo.mjs --base https://appibara.com
 *
 * Absolute https://appibara.com URLs found in the sitemap and pages are
 * fetched from --base instead, so a local build can be checked before deploy.
 */
const SITE = "https://appibara.com";
const args = process.argv.slice(2);
const baseIndex = args.indexOf("--base");
const BASE = (baseIndex >= 0 ? args[baseIndex + 1] : "http://localhost:3000").replace(/\/$/, "");

const failures = [];
const fail = (where, message) => failures.push(`${where}: ${message}`);

const toBase = (url) => (url.startsWith(SITE) ? BASE + url.slice(SITE.length) : new URL(url, BASE).href);
const pathOf = (url) => new URL(url).pathname;

async function get(url, init) {
  try {
    return await fetch(toBase(url), { redirect: "manual", ...init });
  } catch (error) {
    return { ok: false, status: 0, headers: new Headers(), text: async () => String(error) };
  }
}

function decode(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function attr(html, pattern) {
  const match = pattern.exec(html);
  return match ? decode(match[1]) : null;
}

// --- sitemap ----------------------------------------------------------------
const sitemapResponse = await get(`${SITE}/sitemap.xml`);
if (!sitemapResponse.ok) {
  console.error(`sitemap.xml returned ${sitemapResponse.status}`);
  process.exit(1);
}
const sitemap = await sitemapResponse.text();
const pages = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
  loc: /<loc>([^<]+)<\/loc>/.exec(block)[1],
  lastmod: /<lastmod>([^<]+)<\/lastmod>/.exec(block)?.[1],
  images: [...block.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(([, src]) => src),
}));

const titles = new Map();
const checkedAssets = new Map();

async function checkAsset(url, where, expectedType) {
  if (!checkedAssets.has(url)) {
    checkedAssets.set(
      url,
      get(url).then((response) => ({
        status: response.status,
        type: response.headers.get("content-type") ?? "",
      })),
    );
  }
  const { status, type } = await checkedAssets.get(url);
  if (status !== 200) {
    fail(where, `${url} returned ${status}`);
  } else if (expectedType && !type.startsWith(expectedType)) {
    fail(where, `${url} has content-type "${type}", expected ${expectedType}`);
  }
}

async function checkPage({ loc, lastmod, images }) {
  const where = pathOf(loc);
  if (lastmod && Number.isNaN(Date.parse(lastmod))) {
    fail(where, `invalid lastmod "${lastmod}"`);
  }
  if (lastmod && Date.parse(lastmod) > Date.now() + 24 * 60 * 60 * 1000) {
    fail(where, `lastmod ${lastmod} is in the future`);
  }

  const response = await get(loc);
  if (response.status !== 200) {
    fail(where, `returned ${response.status}`);
    return;
  }
  const html = await response.text();

  const title = attr(html, /<title>([^<]*)<\/title>/);
  if (!title) fail(where, "missing <title>");
  else titles.set(title, [...(titles.get(title) ?? []), where]);

  const description = attr(html, /<meta name="description" content="([^"]*)"/);
  if (!description) fail(where, "missing meta description");
  else if (description.length > 200) fail(where, `meta description is ${description.length} chars (keep under ~160-200)`);

  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  if (!canonical) fail(where, "missing canonical");
  else if (canonical.replace(/\/$/, "") !== loc.replace(/\/$/, "")) {
    fail(where, `canonical ${canonical} does not match sitemap URL ${loc}`);
  }

  const ogImage = attr(html, /<meta property="og:image" content="([^"]*)"/);
  if (!ogImage) fail(where, "missing og:image");
  else await checkAsset(ogImage, where, "image/");

  if (!/<meta name="twitter:card"/.test(html)) fail(where, "missing twitter:card");

  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json);
    } catch (error) {
      fail(where, `invalid JSON-LD: ${error.message}`);
    }
  }

  // Markdown alternate declared by the page itself (ignore the site-wide llms-full link).
  const markdownLinks = [...html.matchAll(/<link rel="alternate" type="text\/markdown" href="([^"]*)"/g)]
    .map(([, href]) => decode(href))
    .filter((href) => !href.endsWith("/llms-full.txt"));
  for (const href of markdownLinks) {
    await checkAsset(href, where, "text/markdown");
  }

  for (const image of images) {
    await checkAsset(image, where, "image/");
  }
}

// Small concurrency pool so a local server is not overwhelmed.
const queue = [...pages];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length > 0) {
      await checkPage(queue.shift());
    }
  }),
);

for (const [title, paths] of titles) {
  if (paths.length > 1) fail(paths.join(", "), `duplicate title "${title}"`);
}

// --- AI / feed endpoints ----------------------------------------------------
const ENDPOINTS = [
  ["/robots.txt", "text/plain"],
  ["/llms.txt", "text/markdown"],
  ["/llms-full.txt", "text/markdown"],
  ["/llms-studio.txt", "text/markdown"],
  ["/llms-blog.txt", "text/markdown"],
  ["/blog.md", "text/markdown"],
  ["/feed.xml", "application/rss+xml"],
  ["/feed.json", "application/feed+json"],
];
for (const [path, type] of ENDPOINTS) {
  await checkAsset(`${SITE}${path}`, path, type);
}

// Every link in llms.txt that points at this site must resolve.
const llms = await (await get(`${SITE}/llms.txt`)).text();
for (const [, href] of llms.matchAll(/\]\((https:\/\/appibara\.com[^)\s]*)\)/g)) {
  await checkAsset(href, "/llms.txt");
}

// Content negotiation: the home page and a post must answer Accept: text/markdown.
for (const path of ["/", pages.find((page) => pathOf(page.loc).startsWith("/blog/"))?.loc].filter(Boolean)) {
  const response = await get(path.startsWith("http") ? path : `${SITE}${path}`, {
    headers: { Accept: "text/markdown" },
  });
  const type = response.headers.get("content-type") ?? "";
  if (!type.startsWith("text/markdown")) {
    fail(pathOf(toBase(path.startsWith("http") ? path : `${SITE}${path}`)), `Accept: text/markdown returned "${type}"`);
  }
}

// --- report -----------------------------------------------------------------
console.log(`Checked ${pages.length} sitemap URLs and ${checkedAssets.size} linked resources against ${BASE}.`);
if (failures.length > 0) {
  console.error(`\n${failures.length} problem(s):`);
  failures.forEach((failure) => console.error(`  - ${failure}`));
  process.exit(1);
}
console.log("All checks passed.");
