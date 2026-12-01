import { readFile } from "node:fs/promises";
import path from "node:path";
import type { IconManifest } from "@/lib/icons";
import { SITE_INFO } from "@/lib/site-data";

export const dynamic = "force-static";

export async function GET() {
  let manifest: IconManifest | null = null;
  try {
    const raw = await readFile(
      path.join(process.cwd(), "public", "icons-data", "manifest.json"),
      "utf8",
    );
    manifest = JSON.parse(raw) as IconManifest;
  } catch {
    manifest = null;
  }

  const families = manifest
    ? Object.values(manifest.families).filter((family) => family.count > 0)
    : [];
  const total = families.reduce((sum, family) => sum + family.count, 0);

  const lines = [
    "# Appibara Icons — Dual-Tone SVG Icon Library",
    "",
    "> A calm-tech collection of dual-tone SVG vector icons across Duo and S Duo styles in Solid, Regular, Light, and Thin weights, ready for web and mobile interfaces.",
    "",
    `- Canonical HTML URL: ${SITE_INFO.url}/icons`,
    `- Studio Knowledge Map: ${SITE_INFO.url}/llms.txt`,
    ...(total > 0 ? [`- Total icons: ${total.toLocaleString("en-GB")}`] : []),
    ...(manifest?.generatedAt
      ? [`- Last updated: ${manifest.generatedAt.slice(0, 10)}`]
      : []),
    "",
    "## Families",
    "",
    ...families.map(
      (family) => `- **${family.label}**: ${family.count.toLocaleString("en-GB")} icons`,
    ),
    "",
    "## Using the library",
    "",
    `Browse and search the icons at ${SITE_INFO.url}/icons. Each icon can be previewed in either family, recoloured with separate primary and secondary colours, and copied or downloaded as SVG.`,
    "",
    "Icon data is published as JSON:",
    "",
    `- ${SITE_INFO.url}/icons-data/manifest.json — family names and counts`,
    ...Object.entries(manifest?.families ?? {}).map(
      ([key, family]) => `- ${SITE_INFO.url}/icons-data/${key}.json — every icon in the ${family.label} family`,
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      Vary: "Accept",
      Link: `<${SITE_INFO.url}/icons>; rel="canonical"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
