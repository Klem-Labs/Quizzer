import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Keep visited dynamic and static route segments warm in the client router cache.
    staleTimes: {
      dynamic: 60,
      static: 300,
    },
  },
  // Notes, questions and the schedule are read from disk at request time.
  outputFileTracingIncludes: {
    "/*": ["./notes/**/*.md", "./notes/*/_subject.json", "./content/**/*.json"],
  },
};

export default nextConfig;
