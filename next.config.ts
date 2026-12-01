import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Avatar URLs change whenever the picture does, so cache them for 31 days.
    minimumCacheTTL: 2_678_400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
        pathname: '/u/**',
      },
    ],
  },
  async rewrites() {
    return {
      // Serve Markdown to agents that ask for it, such as `curl -H "Accept: text/markdown"`.
      beforeFiles: [
        {
          source: '/',
          has: [
            { type: 'header', key: 'accept', value: '(.*)text/markdown(.*)' },
          ],
          destination: '/llms.txt',
        },
      ],
    };
  },
  experimental: {
    // Inline the (small) Tailwind stylesheet to avoid a render-blocking request.
    inlineCss: true,
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
