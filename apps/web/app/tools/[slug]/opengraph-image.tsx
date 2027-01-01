import { ImageResponse } from "next/og";
import { getCategoryBySlug, getToolBySlug } from "@workspace/tool-registry";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function ToolOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  const category = tool ? getCategoryBySlug(tool.category) : undefined;

  const title = tool?.name ?? "Browser Tool";
  const description =
    tool?.description ?? "Fast, privacy-first utility running locally in your browser.";
  const categoryName = category?.name ?? "Browser Utility";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #090d16 0%, #1e1b4b 60%, #312e81 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              background: "rgba(99, 102, 241, 0.22)",
              border: "1px solid rgba(129, 140, 248, 0.45)",
              borderRadius: "999px",
              padding: "10px 22px",
              fontSize: 22,
              fontWeight: 600,
              color: "#c7d2fe",
            }}
          >
            {categoryName}
          </div>
          <div
            style={{
              display: "flex",
              background: "rgba(16, 185, 129, 0.18)",
              border: "1px solid rgba(52, 211, 153, 0.4)",
              borderRadius: "999px",
              padding: "10px 22px",
              fontSize: 20,
              fontWeight: 600,
              color: "#6ee7b7",
            }}
          >
            Runs 100% in Browser
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              color: "#cbd5e1",
              lineHeight: 1.35,
            }}
          >
            {description}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 24,
            color: "#a5b4fc",
            fontWeight: 600,
          }}
        >
          <span>ToolPlatform</span>
          <span>/tools/{slug}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
