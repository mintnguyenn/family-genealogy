import type { NextConfig } from 'next'

import { OLD_MEMBER_LINKS } from './utils/memberLinks'

const nextConfig: NextConfig = {
  allowedDevOrigins: process.env.DEV_HOSTNAME ? [process.env.DEV_HOSTNAME] : [],
  // Avoid printing login credentials when running the development server.
  logging: { serverFunctions: false },
  experimental: { serverActions: { bodySizeLimit: '25mb' } },
  output: process.env.BUILD_STANDALONE === '1' ? 'standalone' : undefined,
  // A member's page and edit form are /dashboard/members/detail?id= and /edit?id=;
  // links saved or shared before that keep working.
  async redirects() {
    return OLD_MEMBER_LINKS.map((link) => ({ ...link, permanent: false }))
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains'
          }
        ]
      }
    ]
  }
}

export default nextConfig
