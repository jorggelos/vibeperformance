import type { NextConfig } from "next";

const pages = process.env.GITHUB_PAGES === "true";
const basePath = "/vibeperformance";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_BASE_PATH: pages ? basePath : "",
  },
  ...(pages
    ? {
        output: "export" as const,
        basePath,
        assetPrefix: basePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {
        cacheComponents: true,
        partialPrefetching: true,
      }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
