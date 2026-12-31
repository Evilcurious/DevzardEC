/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  reactStrictMode: true,
  // Allow large file uploads (template zips up to 600MB) through API routes.
  // Multipart form-data / raw streaming bodies are handled server-side and
  // limited by the upload route itself, not by Next's JSON body parser.
  experimental: {
    // fs/path are used server-side for zip extraction + static demo serving.
    serverComponentsExternalPackages: ['fs', 'path'],
  },
};

module.exports = nextConfig;
