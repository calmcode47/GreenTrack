import type { NextConfig } from 'next';
import path from 'path';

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
  }),

  // Base configuration
  reactStrictMode: true,
  swcMinify: true,
  
  // Environment settings
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  },

  // Development server
  ...(isDev && {
    webpackDevMiddleware: (config) => {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      }
      return config
    },
  }),

  // Output configuration
  ...(process.env.NODE_ENV === 'production' && {
    output: 'standalone',
  }),

  experimental: {
    forceSwcTransforms: true,
    esmExternals: false,
  },

  // Headers for cache control
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: isDev ? 'no-cache, no-store, must-revalidate' : 'public, max-age=3600',
          },
        ],
      },
    ];
  },

  webpack: (config, { dev, isServer }) => {
    // Windows-specific webpack optimizations
    if (isWindows) {
      config.watchOptions = {
        ignored: /node_modules/,
        aggregateTimeout: 300,
        poll: 1000, // Use polling for Windows file watching
      };
      
      // Fix Windows path issues
      config.resolve.symlinks = false;
      if (config.resolve.alias) {
        config.resolve.alias['@'] = path.join(process.cwd(), '.');
      }
    }
    return config;
  },
};

export default nextConfig;
