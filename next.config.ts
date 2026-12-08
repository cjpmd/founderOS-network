import type { NextConfig } from "next";

// Cache Components is off on purpose: almost every members-area page reads the
// session, and classic dynamic rendering keeps that simple. See DECISIONS.md.
const nextConfig: NextConfig = {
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
