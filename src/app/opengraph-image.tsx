import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = `${siteConfig.name} - ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default social share image, generated at build time. */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background:
          "linear-gradient(135deg, #312e81 0%, #4f46e5 60%, #6366f1 100%)",
        color: "white",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: 24,
            background: "white",
            color: "#4f46e5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 64,
            fontWeight: 700,
          }}
        >
          Q
        </div>
        <div style={{ fontSize: 72, fontWeight: 700 }}>{siteConfig.name}</div>
      </div>
      <div style={{ marginTop: 40, fontSize: 52, fontWeight: 600 }}>
        {siteConfig.tagline}
      </div>
      <div
        style={{ marginTop: 20, fontSize: 30, opacity: 0.85, maxWidth: 900 }}
      >
        Age, percentage, EMI, GST, unit conversion and 200+ more. Fast, accurate
        and private.
      </div>
      <div style={{ marginTop: "auto", fontSize: 28, opacity: 0.8 }}>
        {siteConfig.url.replace(/^https?:\/\//, "")}
      </div>
    </div>,
    size,
  );
}
