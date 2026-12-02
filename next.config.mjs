/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  images: {
    formats: ['image/webp'],
    minimumCacheTTL: 14400,
  },
  experimental: {
    optimizePackageImports: ['framer-motion'],
  },
}
export default nextConfig
