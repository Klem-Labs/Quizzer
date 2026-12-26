import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Notes, questions and the schedule are read from disk at request time.
  outputFileTracingIncludes: {
    "/*": ["./notes/**/*.md", "./notes/*/_subject.json", "./content/**/*.json"],
  },
};

export default nextConfig;
