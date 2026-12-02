import type { MetadataRoute } from "next";

/** Web app manifest → served at /manifest.webmanifest; makes the app installable. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Next Template",
    short_name: "Template",
    description: "Enterprise frontend patterns notebook",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#4f46e5",
    dir: "auto",
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Users", url: "/users" },
      { name: "Dashboard", url: "/dashboard" },
    ],
  };
}
