/** @type {import('next').NextConfig} */
const nextConfig = {
  // Builds a self-contained server bundle for the Docker image
  output: 'standalone',
  poweredByHeader: false,
  reactStrictMode: true,
}

export default nextConfig
