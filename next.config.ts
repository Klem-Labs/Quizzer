import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Keep visited dynamic and static route segments warm in the client router cache.
    staleTimes: {
      dynamic: 60,
      static: 300,
    },
  },
  // Notes, questions, manifest and the schedule are read from disk at request time.
  outputFileTracingIncludes: {
    "/*": [
      "./notes/**/*.md",
      "./notes/*/_subject.json",
      "./content/**/*.json",
      "./src/generated/content-manifest.json",
    ],
  },
  async headers() {
    return [
      {
        source: "/content-assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=2592000",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
