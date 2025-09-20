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
  
  // Experimental features with proper tracing configuration
  experimental: {
    outputFileTracingRoot: __dirname, // This is the correct place for the tracing root
  },
};

module.exports = nextConfig;