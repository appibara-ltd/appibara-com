import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const dynamic = "force-static";

const SIZE = { width: 1200, height: 630 };

const HEADLINE = "UI/UX-focused software & design studio";
const SUBTITLE =
  "Calm Technology, SaaS platforms, mobile apps and developer tools.";
const FOOTER_LEFT = "appibara.com";
const FOOTER_RIGHT = "London, UK";

/**
 * Downloads a Google Font subset containing only `text`, as TTF (Satori cannot
 * read woff2). Runs once at build time because the route is force-static, the
 * same way next/font fetches the site's fonts.
 */
async function loadGoogleFont(family: string, weight: number, text: string) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
    family,
  )}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(cssUrl)).text();
  const fontUrl = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(
    css,
  )?.[1];
  if (!fontUrl) {
    throw new Error(`Could not load ${family} ${weight} for the OG image`);
  }
  return (await fetch(fontUrl)).arrayBuffer();
}

// Scale the 4091px-wide source so the visible artwork is ~440px wide.
const LOGO_SCALE = 440 / (4070 - 266);
const LOGO = {
  width: Math.round(4091 * LOGO_SCALE),
  height: Math.round(1024 * LOGO_SCALE),
  offsetX: Math.round(266 * LOGO_SCALE),
  offsetY: Math.round(276 * LOGO_SCALE),
  visibleWidth: Math.round((4070 - 266) * LOGO_SCALE),
  visibleHeight: Math.round((775 - 276) * LOGO_SCALE),
};

export async function GET() {
  // Black-text wordmark, for the light background below.
  const logo = await readFile(
    path.join(process.cwd(), "public", "appibara_logo.png"),
  );
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  // Same pairing as the site: Audiowide for headings, Nunito for body text.
  const [audiowide, nunito, nunitoBold] = await Promise.all([
    loadGoogleFont("Audiowide", 400, HEADLINE),
    loadGoogleFont("Nunito", 400, SUBTITLE + FOOTER_LEFT),
    loadGoogleFont("Nunito", 700, FOOTER_RIGHT),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background:
            "radial-gradient(circle at 15% 20%, rgba(225,113,0,0.18), transparent 45%), radial-gradient(circle at 85% 85%, rgba(21,93,252,0.18), transparent 45%), #fafaf9",
          color: "#31353c",
          fontFamily: "Nunito",
        }}
      >
        {/*
          appibara_logo.png is 4091x1024 with transparent padding around the
          artwork (about x 266-4070, y 276-775). Crop it with a clipping box
          so the visible logo sits flush with the left margin.
        */}
        <div
          style={{
            display: "flex",
            position: "relative",
            width: LOGO.visibleWidth,
            height: LOGO.visibleHeight,
            overflow: "hidden",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            width={LOGO.width}
            height={LOGO.height}
            alt="Appibara LTD"
            style={{
              position: "absolute",
              left: -LOGO.offsetX,
              top: -LOGO.offsetY,
            }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontFamily: "Audiowide",
              fontSize: 64,
              lineHeight: 1.15,
              maxWidth: 1000,
            }}
          >
            {HEADLINE}
          </div>
          <div style={{ fontSize: 32, color: "#5b616b", maxWidth: 980 }}>
            {SUBTITLE}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 26,
            color: "#5b616b",
          }}
        >
          <span>{FOOTER_LEFT}</span>
          <span style={{ color: "#e17100", fontWeight: 700 }}>
            {FOOTER_RIGHT}
          </span>
        </div>
      </div>
    ),
    {
      ...SIZE,
      fonts: [
        { name: "Audiowide", data: audiowide, weight: 400, style: "normal" },
        { name: "Nunito", data: nunito, weight: 400, style: "normal" },
        { name: "Nunito", data: nunitoBold, weight: 700, style: "normal" },
      ],
    },
  );
}
