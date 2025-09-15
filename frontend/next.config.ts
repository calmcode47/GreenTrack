import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Disable all caching during development
  onDemandEntries: {
    maxInactiveAge: 0,
    pagesBufferLength: 1,
  },
  
  // Disable static optimization to prevent caching
  experimental: {
    forceSwcTransforms: true,
  },
  
  // Force development mode optimizations
  env: {
    NEXT_PUBLIC_HOST: process.env.NEXT_PUBLIC_HOST || '0.0.0.0',
    NEXT_PUBLIC_CACHE_BUST: Date.now().toString(),
  },
  
  // Generate ETag based on timestamp for cache busting
  generateEtags: false,
  
  // Disable compression to prevent caching
  compress: false,
  
  // Headers for aggressive cache prevention
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate, max-age=0, s-maxage=0, stale-while-revalidate=0',
          },
          {
            key: 'Pragma',
            value: 'no-cache',
          },
          {
            key: 'Expires',
            value: '-1',
          },
          {
            key: 'X-Cache-Control',
            value: 'no-cache',
          },
          {
            key: 'ETag',
            value: `"${Date.now()}"`,
          },
          {
            key: 'Last-Modified',
            value: new Date().toUTCString(),
          },
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate, max-age=0',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
