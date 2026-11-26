import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // نُبقي إعداد Tailwind مع Turbopack فقط (حذفنا cacheComponents و partialPrefetching)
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
