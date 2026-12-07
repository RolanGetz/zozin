import { ImageResponse } from "next/og"

export const alt = "ZoZin — sterke werkwoorden oefenen"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const Z_PATH =
  "M42.38-45.5L4.55-45.5 4.55-35.3 21.25-35.3C24.12-35.3 28.28-35.49 28.34-35.49L28.41-35.43C28.41-35.36 25.8-33.28 24.18-31.53L3.9-10.21 3.9 0 42.38 0 42.38-10.21 25.94-10.21C22.04-10.21 18.91-10.01 18.85-10.01L18.79-10.08C18.79-10.14 21-12.29 23.01-14.43L42.38-35.3Z"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#191714",
          color: "#F5F0E7",
          fontFamily: "sans-serif",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 512 512">
          <rect width="512" height="512" rx="112" fill="#E9BC35" />
          <path fill="#211E1A" transform="translate(146.3 126.3) scale(5.7) translate(-3.9 45.5)" d={Z_PATH} />
        </svg>
        <div style={{ marginTop: 48, fontSize: 76, fontWeight: 700, lineHeight: 1.1 }}>Sterke werkwoorden</div>
        <div style={{ fontSize: 76, fontWeight: 700, color: "#F2CA50" }}>oefenen</div>
        <div style={{ marginTop: 28, fontSize: 34, color: "#BEB5A9" }}>
          Verleden tijd · voltooid deelwoord · hebben of zijn
        </div>
      </div>
    ),
    size
  )
}
