import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site: no server, no functions, nothing to pay for.
  output: "export",
  images: { unoptimized: true },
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
