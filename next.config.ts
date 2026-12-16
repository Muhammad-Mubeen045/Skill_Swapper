import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  serverExternalPackages: ["@electric-sql/pglite"],
  devIndicators: false,
  // Keep unreviewed questions and answers out of development logs.
  logging: { serverFunctions: false },
};

export default nextConfig;
