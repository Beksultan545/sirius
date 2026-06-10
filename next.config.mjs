/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    serverComponentsExternalPackages: ['bullmq', 'ioredis', 'pdfkit'],
  },
};

export default nextConfig;
