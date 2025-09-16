import type { NextConfig } from "next";
import { join } from "path";

// Detect platform for Windows-specific configuration
const isWindows = process.platform === 'win32';
const isDev = process.env.NODE_ENV === 'development';

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  // Windows-specific optimizations
  ...(isWindows && {
    images: {
      unoptimized: true, // Better performance on Windows
    },
    swcMinify: true, // Use SWC minifier for better Windows performance
    experimental: {
      forceSwcTransforms: true,
      esmExternals: false, // Better Windows compatibility
      serverComponentsExternalPackages: [],
      // Windows-specific optimizations
      windowsFileHandling: true,
    },
    webpack: (config: any, { dev, isServer }: any) => {
      // Windows-specific webpack optimizations
      if (isWindows) {
        config.cache = false; // Disable webpack cache on Windows for stability
        config.watchOptions = {
          ignored: /node_modules/,
          aggregateTimeout: 300,
          poll: 1000, // Use polling for Windows file watching
        };
        
        // Fix Windows path issues
        config.resolve.symlinks = false;
        config.resolve.alias = {
          ...config.resolve.alias,
          '@': join(process.cwd(), '.'),
        };
      }
      return config;
    },
  }),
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
