/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  env: {
    DEFAULT_ADMIN_USER: 'admin',
    DEFAULT_ADMIN_PASSWORD: 'admin123',
    HERMES_PATH: '/home/admin/.hermes',
    VERSION: '1.0.0'
  }
}

module.exports = nextConfig