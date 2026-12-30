import { ImageResponse } from "next/og";
import { SITE_HOST } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

export function renderOgImage(title: string, subtitle: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0a0a0a",
          color: "#ededed",
          borderLeft: "24px solid #d97706",
        }}
      >
        <div style={{ fontSize: title.length > 60 ? 56 : 76, lineHeight: 1.15 }}>
          {title.length > 120 ? `${title.slice(0, 117)}...` : title}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 }}>
          <span>{subtitle}</span>
          <span style={{ color: "#d97706" }}>{SITE_HOST}</span>
        </div>
      </div>
    ),
    OG_SIZE
  );
}
