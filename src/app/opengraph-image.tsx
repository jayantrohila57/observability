import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/site-config";

export const alt = siteConfig.name;
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        background:
          "linear-gradient(145deg, #0a0a0a 0%, #262626 55%, #171717 100%)",
        color: "#fafafa",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        justifyContent: "center",
        padding: "72px",
        width: "100%",
      }}
    >
      <p
        style={{
          fontSize: 28,
          letterSpacing: "0.08em",
          margin: 0,
          opacity: 0.75,
          textTransform: "uppercase",
        }}
      >
        {siteConfig.shortName}
      </p>
      <h1
        style={{
          fontSize: 64,
          fontWeight: 700,
          lineHeight: 1.1,
          margin: "16px 0 24px",
        }}
      >
        {siteConfig.name}
      </h1>
      <p
        style={{
          fontSize: 28,
          lineHeight: 1.4,
          margin: 0,
          maxWidth: 900,
          opacity: 0.9,
        }}
      >
        {siteConfig.tagline}
      </p>
    </div>,
    { ...size },
  );
}
