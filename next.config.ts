import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    const backendUrl = process.env.API_URL || "https://nbibd-ecommerce-server.vercel.app";
    const imageBase = process.env.NEXT_PUBLIC_IMAGE_BASE_URL?.replace(/\/+$/, "");

    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendUrl.replace(/\/+$/, "")}/api/v1/:path*`,
      },
      ...(imageBase
        ? [
            {
              source: "/_cdn/:path*",
              destination: `${imageBase}/:path*`,
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;