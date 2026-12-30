import type { NextConfig } from "next";
import { APEX_HOST, FEED_PATH, SITE_URL } from "./lib/site";

// Stop other sites from framing these pages, and browsers from guessing file types.
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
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
