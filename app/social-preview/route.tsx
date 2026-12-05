import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { definition, headline } from "../../lib/site-metadata";

export async function GET() {
  const lockup = await readFile(join(process.cwd(), "public/brand/variants/reverse-on-blue/lockup.svg"));
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 76px", background: "#0052FF", color: "#FFFFFF", fontFamily: "sans-serif" }}>
      <img src={`data:image/svg+xml;base64,${lockup.toString("base64")}`} width={246} height={45} alt="Mouthfolio" />
      <div style={{ display: "flex", flexDirection: "column", fontSize: 58, lineHeight: 1.18, letterSpacing: -2 }}>
        <span>{headline}</span><span style={{ fontSize: 38, letterSpacing: -0.6, marginTop: 24 }}>{definition}</span>
      </div>
      <span style={{ fontSize: 22 }}>Powered by ASOF Data</span>
    </div>,
    { width: 1200, height: 630 }
  );
}
