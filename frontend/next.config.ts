import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:8010";

const nextConfig: NextConfig = {
  // Foto barang disimpan di Laravel, disajikan lewat origin frontend.
  async rewrites() {
    return [{ source: "/storage/:path*", destination: `${API_URL}/storage/:path*` }];
  },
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
