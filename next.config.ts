import type { NextConfig } from "next";
import { APEX_HOST, FEED_PATH, SITE_URL } from "./lib/site";

const nextConfig: NextConfig = {
  // Written into the code at build time. Used as a cache key in lib/posts.ts.
  env: { CACHE_VERSION: Date.now().toString(36) },
  async redirects() {
    return [
      // Serve the site from one address only, so search engines see no duplicates.
      {
        source: "/:path*",
        has: [{ type: "host", value: APEX_HOST }],
        destination: `${SITE_URL}/:path*`,
        permanent: true,
      },
      // Address advertised before the feed was fixed.
      { source: "/feed.xml", destination: FEED_PATH, permanent: true },
    ];
  },
};

export default nextConfig;
