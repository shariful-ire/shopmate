/** @type {import('next').NextConfig} */
const cspHeader = [
  "script-src 'self' 'unsafe-inline' https://chattermate.ai",
  "frame-src 'self' https://chattermate.ai",
  "img-src 'self' https://chattermate.ai data: blob:",
  "connect-src 'self' https://chattermate.ai",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://chattermate.ai",
  "font-src 'self' https://fonts.gstatic.com https://chattermate.ai",
].join('; ');

const nextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
