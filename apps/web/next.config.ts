import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.cloudflare.com' },
      { protocol: 'https', hostname: '**.amazonaws.com' },
      { protocol: 'https', hostname: 'placehold.co' },
    ],
  },
  transpilePackages: ['@damiao/ui', '@damiao/types'],
};

export default nextConfig;
