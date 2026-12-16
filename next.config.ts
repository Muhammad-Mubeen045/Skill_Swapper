import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  serverExternalPackages: ["@electric-sql/pglite"],
  devIndicators: false,
};

export default nextConfig;
