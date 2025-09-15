import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Enable external access for other devices on the network
  experimental: {
    // Allow external connections
  },
  // Configure hostname and port for network access
  env: {
    NEXT_PUBLIC_HOST: process.env.NEXT_PUBLIC_HOST || '0.0.0.0',
  },
};

export default nextConfig;
