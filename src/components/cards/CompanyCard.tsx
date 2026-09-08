'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from 'next-intl'
import { colors } from '@/lib/colors'

type Props = {
  id: string
  name: string
  slug: string
  logo_url?: string | null
  city?: string | null
  description?: string | null
  founded_year?: number | null
  website_url?: string | null
  instagram_url?: string | null
}

export default function CompanyCard({
  name, slug, logo_url, city, description,
  founded_year, website_url, instagram_url,
}: Props) {
  const locale = useLocale()

  return (
    <Link href={`/companies/${slug}`} className="group flex flex-col">

      {/* 대표 이미지 — 1:1 정사각형 */}
      <div className="rounded-2xl overflow-hidden mb-3 relative flex items-center justify-center"
        style={{ aspectRatio: '1/1', backgroundColor: colors.green + '28' }}>
        {logo_url ? (
          <Image src={logo_url} alt={name} fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition duration-300" />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-4xl"
              style={{ backgroundColor: colors.green + '33' }}>
              🎭
            </div>
          </div>
        )}
      </div>

      {/* 배지 */}
      <div className="flex flex-wrap gap-1 mb-2">
        <span className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
          style={{ backgroundColor: colors.green }}>
          {locale === 'ko' ? '공연단체' : 'Organization'}
        </span>
        {founded_year && (
          <span className="text-xs px-2 py-0.5 rounded-full"
            style={{ backgroundColor: colors.gold + '33', color: colors.black }}>
            {locale === 'ko' ? `${founded_year}년 설립` : `Founded ${founded_year}`}
          </span>
        )}
      </div>

      {/* 극단명 */}
      <p className="font-bold text-base leading-snug mb-1 line-clamp-1 group-hover:opacity-70 transition"
        style={{ color: colors.black }}>
        {name}
      </p>

      {/* 위치 */}
      <p className="text-sm mb-0.5" style={{ color: colors.blackLight }}>
        📍 {city || 'Sydney'}
      </p>

      {/* 소개 */}
      {description && (
        <p className="text-sm line-clamp-2" style={{ color: colors.blackLight }}>
          {description}
        </p>
      )}

      {/* 링크 아이콘 */}
      {(website_url || instagram_url) && (
        <div className="flex gap-2 mt-1">
          {website_url && (
            <span className="text-xs" style={{ color: colors.blueText }}>
              🌐 {locale === 'ko' ? '웹사이트' : 'Website'}
            </span>
          )}
          {instagram_url && (
            <span className="text-xs" style={{ color: colors.blackLight }}>📷</span>
          )}
        </div>
      )}

    </Link>
  )
}
