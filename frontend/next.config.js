const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  // Disable type checking during production build
  distDir: '.next',
  
  // Output file tracing configuration (moved out of experimental)
  outputFileTracingRoot: path.join(__dirname, '../../'),
  
  // Remove experimental section as outputFileTracingRoot is now top-level
  experimental: {
    // Keep other experimental features here if needed
  },
};

module.exports = nextConfig;