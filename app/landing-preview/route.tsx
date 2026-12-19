import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { definition } from "../../lib/site-metadata";

// Build the card once. Each reader route keeps its original share asset.
export const dynamic = "force-static";

export async function GET() {
  const logo = await readFile(join(process.cwd(), "public/brand/variants/on-light/lockup.svg"), "base64");
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
      padding: "62px 76px", background: "#ffffff", color: "#16181d", fontFamily: "sans-serif" }}>
      <img alt="Mouthfolio" width={280} height={51} src={"data:image/svg+xml;base64," + logo} />
      <div style={{ display: "flex", flexDirection: "column", fontSize: 100, lineHeight: 1.04, letterSpacing: -5 }}>
        <span>Their views.</span><span>On the chart.</span>
      </div>
      <span style={{ fontSize: 33, letterSpacing: -0.8, color: "#41454d" }}>{definition}</span>
    </div>,
    { width: 1200, height: 630 },
  );
}
