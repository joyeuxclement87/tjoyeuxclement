import { ImageResponse } from "next/og";

export const alt = "T. Joyeux Clement — Multidisciplinary creative in Kigali, Rwanda";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
          background: "#0E0F0E",
          color: "#F2EFE9",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 4, color: "#D4A13A", textTransform: "uppercase" }}>
          Kigali, Rwanda
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 110, lineHeight: 1, fontWeight: 600 }}>T. Joyeux Clement</div>
          <div style={{ fontSize: 40, marginTop: 24, color: "#9E9A91" }}>
            Graphic design · Video & motion · Web design
          </div>
        </div>
      </div>
    ),
    size
  );
}
