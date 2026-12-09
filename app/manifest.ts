import type { MetadataRoute } from "next";
import { birthday } from "@/content/birthday";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `Happy birthday, ${birthday.firstName}`,
    short_name: `For ${birthday.petName}`,
    start_url: "/",
    display: "fullscreen",
    orientation: "portrait",
    background_color: "#1a0b2e",
    theme_color: "#1a0b2e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
