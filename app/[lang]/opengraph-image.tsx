import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { content, langs, type Lang } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Isaac Henrique · isaachi.dev";
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

// Preview shown when the link is shared on LinkedIn, WhatsApp, X and others.
export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const t = content[(await params).lang as Lang];
  const photo = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/isaac.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 64, padding: "0 80px", background: "#020705", color: "#d9eade", fontFamily: "monospace" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 24 }}>
          <div style={{ fontSize: 28, color: "#62cfdc" }}>isaachi.dev</div>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1, color: "#92ec6c", letterSpacing: -3 }}>Isaac Henrique</div>
          <div style={{ fontSize: 36, lineHeight: 1.3 }}>{t.role}</div>
          <div style={{ display: "flex", fontSize: 26, color: "#8ba595", borderTop: "1px solid rgba(130,235,120,0.3)", paddingTop: 24 }}>
            React · Node.js · Java · Python · GCP · AWS
          </div>
        </div>
        <div style={{ display: "flex", width: 300, height: 300, borderRadius: 150, overflow: "hidden", border: "3px solid #92ec6c" }}>
          <img src={photo} width={420} height={420} style={{ marginLeft: -114, marginTop: -42, filter: "brightness(0.85)" }} />
        </div>
      </div>
    ),
    size,
  );
}
