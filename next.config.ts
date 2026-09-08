import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin'
import { withSentryConfig } from '@sentry/nextjs'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
]

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    // Some local DNS resolvers return Supabase through NAT64 (64:ff9b::/96).
    // Next's development image proxy rejects that address as private even though
    // the public Storage object is reachable, so bypass optimization only locally.
    unoptimized: process.env.NODE_ENV === 'development',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
};

const composed = withNextIntl(nextConfig)

// Sentry 는 맨 바깥에 둔다. 안쪽 플러그인들이 만든 최종 설정을 받아
// 빌드에 계측을 얹는 방식이라 순서가 중요하다.
//
// DSN 이 없으면 감싸지 않는다. 래퍼 자체는 빌드 시 소스맵 처리 등을 하므로,
// 쓰지도 않을 때 빌드를 무겁게 만들 이유가 없다.
export default process.env.NEXT_PUBLIC_SENTRY_DSN
  ? withSentryConfig(composed, {
      // 소스맵 업로드는 SENTRY_AUTH_TOKEN 이 있을 때만 동작한다.
      // 없으면 조용히 건너뛰므로, 토큰을 넣기 전에도 빌드는 깨지지 않는다.
      silent: true,
      // 오류 스택을 원본 코드로 되돌리려면 소스맵이 필요하다.
      // 다만 공개 배포본에 남기지는 않는다.
      widenClientFileUpload: true,
    })
  : composed;
