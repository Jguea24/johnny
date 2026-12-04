import { ImageResponse } from "next/og";
import { getPublicSiteSettings } from "@/lib/site-settings";

export const alt = "Presentación del sitio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture that WhatsApp and social networks show next to a link. */
export default async function OpenGraphImage() {
  const { title, description } = await getPublicSiteSettings();

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          padding: 96,
          background: "#0b1b33",
          color: "#fff",
        }}
      >
        <div style={{ width: 96, height: 12, background: "#22d3ee" }} />
        <div style={{ marginTop: 40, fontSize: 112 }}>{title}</div>
        <div style={{ marginTop: 24, fontSize: 40, lineHeight: 1.4, color: "#cbd5e1" }}>{description}</div>
      </div>
    ),
    size,
  );
}
