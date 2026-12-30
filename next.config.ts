import type { NextConfig } from "next";
import { APEX_HOST, FEED_PATH, SITE_URL } from "./lib/site";

const nextConfig: NextConfig = {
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
