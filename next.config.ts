import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This app shares one domain with the brochure site behind a path-based proxy. Its `/_next`
  // files are served under this prefix so they never collide with the brochure site's `/_next`.
  // The proxy routes `/switchback-assets/*` here. Images use the Sanity CDN directly
  // (`unoptimized`), so no `/_next/image` request bypasses the prefix.
  assetPrefix: "/switchback-assets",
  cacheComponents: true,
  partialPrefetching: true,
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
