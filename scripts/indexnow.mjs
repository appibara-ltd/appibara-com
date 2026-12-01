#!/usr/bin/env node
/**
 * Submits recently changed URLs from the live sitemap to IndexNow
 * (Bing, Yandex, Seznam, Naver, ...). Bing's index feeds Copilot and
 * ChatGPT search, so this gets new posts in front of them sooner.
 *
 * Run after a production deploy is live (see .github/workflows/indexnow.yml):
 *   node scripts/indexnow.mjs              # URLs with lastmod in the last 7 days
 *   node scripts/indexnow.mjs --days 30
 *   node scripts/indexnow.mjs --all        # every URL in the sitemap
 *   node scripts/indexnow.mjs --dry-run    # print, don't submit
 *
 * The key is public by design: IndexNow verifies ownership by fetching
 * https://appibara.com/<key>.txt, which lives in /public.
 */
const SITE = "https://appibara.com";
const KEY = "bebe8bc4904da308c12a0405a8b51845";
const ENDPOINT = "https://api.indexnow.org/indexnow";
// Pages that change whenever a post is published.
const ALWAYS = [SITE, `${SITE}/blog`];

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const all = args.includes("--all");
const daysIndex = args.indexOf("--days");
const days = daysIndex >= 0 ? Number(args[daysIndex + 1]) : 7;
if (!Number.isFinite(days) || days <= 0) {
  console.error("--days must be a positive number");
  process.exit(1);
}

async function readSitemap() {
  const response = await fetch(`${SITE}/sitemap.xml`);
  if (!response.ok) {
    throw new Error(`Sitemap request failed: ${response.status}`);
  }
  const xml = await response.text();
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
    loc: /<loc>([^<]+)<\/loc>/.exec(block)?.[1],
    lastmod: /<lastmod>([^<]+)<\/lastmod>/.exec(block)?.[1],
  }));
}

const entries = await readSitemap();
const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
const urls = all
  ? entries.map((entry) => entry.loc)
  : [
      ...new Set([
        ...ALWAYS,
        ...entries
          .filter((entry) => entry.lastmod && Date.parse(entry.lastmod) >= cutoff)
          .map((entry) => entry.loc),
      ]),
    ];

const urlList = urls.filter((url) => url && url.startsWith(SITE));
console.log(`${urlList.length} URL(s)${all ? "" : ` changed in the last ${days} day(s) (plus home and blog)`}:`);
urlList.forEach((url) => console.log(`  ${url}`));

if (dryRun) {
  console.log("Dry run: nothing submitted.");
  process.exit(0);
}

const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList,
  }),
});

// 200 = accepted, 202 = accepted but key not yet verified.
if (response.status !== 200 && response.status !== 202) {
  console.error(`IndexNow rejected the submission: ${response.status} ${await response.text()}`);
  process.exit(1);
}
console.log(`IndexNow accepted the submission (${response.status}).`);
