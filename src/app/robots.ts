import { MetadataRoute } from 'next'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ozkostage.com'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/dashboard/',  // 대시보드는 크롤링 제외 (개인 페이지)
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
