import { ImageResponse } from "next/og"

export const alt = "ZoZin — sterke werkwoorden oefenen"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const BUBBLE_PATH =
  "M28 10H72Q92 10 92 30V62Q92 82 72 82H38L12 96V72Q8 67 8 60V30Q8 10 28 10Z"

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
        <svg width="120" height="120" viewBox="0 0 100 100">
          <path fill="#FDDA25" d={BUBBLE_PATH} />
          <path
            d="M29 33H69L31 64H71"
            fill="none"
            stroke="#191714"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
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
