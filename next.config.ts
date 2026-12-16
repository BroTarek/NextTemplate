import type { NextConfig } from "next";

// NEXT_OUTPUT=standalone -> Docker image / release tarball
// NEXT_OUTPUT=export     -> static site for GitHub Pages
// unset                  -> normal `next build` + `next start`
const output = process.env.NEXT_OUTPUT as NextConfig["output"] | undefined;
const isExport = output === "export";

const nextConfig: NextConfig = {
  ...(output ? { output } : {}),
  ...(process.env.NEXT_BASE_PATH ? { basePath: process.env.NEXT_BASE_PATH } : {}),
  // Source maps for the Sentry release job only.
  productionBrowserSourceMaps: process.env.SENTRY_SOURCEMAPS === "true",
  images: {
    unoptimized: isExport, // the image optimizer needs a server
    remotePatterns: [
      {
        protocol: "https",
        hostname: "via.assets.so",
        port: "",
        pathname: "**",
      },
      {
        protocol: "http",
        hostname: "via.assets.so",
        port: "",
        pathname: "**",
      },
    ],
  },
};

export default nextConfig;
