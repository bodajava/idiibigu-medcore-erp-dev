import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  reactStrictMode: false,
  allowedDevOrigins: ['127.0.0.1', 'localhost', 'frontend']
};

export default nextConfig;
