import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ZoZin — sterke werkwoorden",
    short_name: "ZoZin",
    description: "Oefen de Nederlandse sterke werkwoorden, ook offline.",
    lang: "nl",
    start_url: "/oefenen",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#14161c",
    theme_color: "#dc5a28",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Oefenen", url: "/oefenen" },
      { name: "Lijst", url: "/lijst" },
    ],
  }
}
