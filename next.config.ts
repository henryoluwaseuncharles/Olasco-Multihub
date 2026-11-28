import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "4.5mb",
    },
    // Customer pages must never reuse a prefetched/visited RSC payload:
    // a newly added vendor or appliance should appear on the next navigation.
    staleTimes: {
      dynamic: 0,
      static: 0,
    },
  },
};

export default nextConfig;
