import type { MetadataRoute } from "next";
import { profile } from "@/content/birthday";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `Joyeux anniversaire, ${profile.firstName}`,
    short_name: `Pour ${profile.petName}`,
    lang: "fr-FR",
    start_url: "/",
    display: "fullscreen",
    orientation: "portrait",
    background_color: "#fff6f9",
    theme_color: "#fff6f9",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
