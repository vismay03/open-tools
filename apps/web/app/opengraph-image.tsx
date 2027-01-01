import { ImageResponse } from "next/og";
import { getPublishedTools, TOOL_CATEGORIES } from "@workspace/tool-registry";

export const alt = "ToolPlatform — Free Browser-Only Online Utilities";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const toolCount = getPublishedTools().length;
  const categoryCount = TOOL_CATEGORIES.length;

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
          background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            background: "rgba(99, 102, 241, 0.22)",
            border: "1px solid rgba(129, 140, 248, 0.45)",
            borderRadius: "999px",
            padding: "10px 22px",
            fontSize: 22,
            fontWeight: 600,
            color: "#c7d2fe",
            alignSelf: "flex-start",
          }}
        >
          {toolCount} Browser-Only Tools • {categoryCount} Categories • Zero Server Uploads
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              fontSize: 66,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
            }}
          >
            Fast, private browser-native tools.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              color: "#cbd5e1",
              lineHeight: 1.35,
            }}
          >
            Developer, PDF, Business, Design, Image, and Text utilities that run 100% locally in your browser.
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
          <span>100% Client-Side Privacy</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
