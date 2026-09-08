/**
 * [아티스트 & 제작진 목록 페이지] - /artists
 */
import { createAdminClient } from '@/lib/supabase/admin'
import { logQueryError } from '@/lib/logError'
import Link from 'next/link'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import { getTranslations } from 'next-intl/server'
import Pagination from '@/components/Pagination'
import { SPECIALTY_VALUES } from '@/lib/specialties'

import type { Metadata } from 'next'

// 정적 metadata 는 로케일을 모른다. 영어 사용자에게도 한국어 제목·설명이 나가므로
// generateMetadata 로 바꿔 현재 로케일의 문구를 쓴다.
export async function generateMetadata(): Promise<Metadata> {
  const tm = await getTranslations('artists')
  return {
    title: tm('metaTitle'),
    description: tm('metaDescription'),
    alternates: { canonical: '/artists' },
  }
}

export const revalidate = 120

const PAGE_SIZE = 20

// 목록은 src/lib/specialties.ts 한 곳에서 관리한다

type Artist = {
  id: string
  name: string
  bio: string | null
  profile_image_url: string | null
  instagram_url: string | null
  website_url: string | null
  specialty: string[] | null
  companies: { name: string; slug: string } | null
}

export default async function ArtistsPage({
  searchParams,
}: {
  searchParams: Promise<{ specialty?: string; page?: string }>
}) {
  const t = await getTranslations('artists')
  const tCommon = await getTranslations('common')
  const { specialty = '', page: pageStr } = await searchParams
  const page = Math.max(1, parseInt(pageStr ?? '1', 10))
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1
  const supabase = createAdminClient()

  // is_artist_public = true인 유저 목록 조회
  let query = supabase
    .from('users')
    .select(`
      id, name, bio, profile_image_url, instagram_url, website_url, specialty,
      companies ( name, slug )
    `, { count: 'exact' })
    .eq('is_artist_public', true)
    .order('name', { ascending: true })
    .range(from, to)

  if (specialty) {
    query = query.contains('specialty', [specialty])
  }

  const { data: artistsRaw, count, error: artistsErr } = await query
  logQueryError('artists.list', artistsErr)

  const artists = (artistsRaw ?? []) as unknown as Artist[]
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>

      {/* Apple 히어로 헤더 */}
      <section style={{ backgroundColor: '#000' }} className="px-4 pt-14 pb-12">
        <div className="max-w-6xl mx-auto">
          <Link href="/" className="md:hidden text-sm hover:opacity-70 transition inline-flex items-center gap-1 mb-6"
            style={{ color: '#2997ff' }}>← {tCommon('backHome')}</Link>
          <p className="text-sm font-semibold mb-2" style={{ color: '#2997ff', letterSpacing: '0.02em' }}>
            OzKoStage
          </p>
          <h1 style={{
            fontSize: 'clamp(2.4rem, 6vw, 52px)',
            fontWeight: 600,
            color: '#f5f5f7',
            letterSpacing: '-0.022em',
            lineHeight: 1.08,
          }}>
            {t('title')}
          </h1>
          <p className="mt-3 text-base" style={{ color: '#a1a1a6' }}>{t('subtitle')}</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10">

        {/* 전문 분야 필터 — DB 값은 Korean 유지, 레이블만 번역 */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <Link
            href="/artists"
            className="px-3 py-1 rounded-full text-xs font-medium border-2 transition hover:opacity-80"
            style={{
              borderColor: specialty === '' ? colors.gold : colors.border,
              backgroundColor: specialty === '' ? colors.gold : 'transparent',
              color: specialty === '' ? colors.black : colors.blackLight,
            }}>
            {t('filterAll')}
          </Link>
          {SPECIALTY_VALUES.map((s) => {
            const active = specialty === s
            return (
              <Link
                key={s}
                href={active ? '/artists' : `/artists?specialty=${encodeURIComponent(s)}`}
                className="px-3 py-1 rounded-full text-xs font-medium border-2 transition hover:opacity-80"
                style={{
                  borderColor: active ? colors.gold : colors.border,
                  backgroundColor: active ? colors.gold : 'transparent',
                  color: active ? colors.black : colors.blackLight,
                }}>
                {t(`specialties.${s}` as Parameters<typeof t>[0])}
              </Link>
            )
          })}
        </div>

        {/* 결과 수 */}
        {(count ?? 0) > 0 && (
          <p className="text-sm mb-5" style={{ color: colors.blackLight }}>
            {t('resultCount', { count: count ?? 0 })}
          </p>
        )}

        {/* 아티스트 목록 */}
        {artists.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {artists.map((artist) => (
              <Link key={artist.id} href={`/artists/${artist.id}`}
                className="group flex flex-col">

                {/* 프로필 이미지 — 1:1 정사각형 */}
                <div className="rounded-2xl overflow-hidden mb-3 relative flex items-center justify-center"
                  style={{ aspectRatio: '1/1', backgroundColor: colors.green + '15' }}>
                  {artist.profile_image_url ? (
                    <Image src={artist.profile_image_url} alt={artist.name} fill
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                      className="object-cover group-hover:scale-105 transition duration-300" />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl text-white font-bold"
                        style={{ backgroundColor: colors.green }}>
                        {artist.name.charAt(0)}
                      </div>
                    </div>
                  )}
                </div>

                {/* 전문 분야 배지 */}
                <div className="flex flex-wrap gap-1 mb-2">
                  {artist.specialty && artist.specialty.length > 0 ? (
                    artist.specialty.slice(0, 2).map((s) => (
                      <span key={s} className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: colors.gold + '55', color: colors.black }}>
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: colors.gold, color: colors.black }}>
                      {t('defaultBadge')}
                    </span>
                  )}
                </div>

                {/* 이름 */}
                <p className="font-bold text-base leading-snug mb-1 line-clamp-1 group-hover:opacity-70 transition"
                  style={{ color: colors.black }}>
                  {artist.name}
                </p>

                {/* 소속 극단 */}
                {artist.companies && (
                  <p className="text-sm mb-0.5 truncate" style={{ color: colors.green }}>
                    🏛️ {artist.companies.name}
                  </p>
                )}

                {/* 자기소개 미리보기 */}
                {artist.bio && (
                  <p className="text-sm line-clamp-2" style={{ color: colors.blackLight }}>
                    {artist.bio}
                  </p>
                )}

                {/* 링크 아이콘들 */}
                {(artist.instagram_url || artist.website_url) && (
                  <div className="flex gap-2 mt-1">
                    {artist.instagram_url && (
                      <span className="text-xs" style={{ color: colors.blackLight }}>📷</span>
                    )}
                    {artist.website_url && (
                      <span className="text-xs" style={{ color: colors.blue }}>🌐</span>
                    )}
                  </div>
                )}

              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">🎭</div>
            <p className="text-lg font-medium mb-2" style={{ color: colors.black }}>
              {specialty ? t('noResultFiltered', { specialty }) : t('noResult')}
            </p>
            <p className="text-sm" style={{ color: colors.blackLight }}>
              {specialty ? t('noResultFilteredHint') : t('noResultHint')}
            </p>
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          buildHref={(p) => {
            const qs = new URLSearchParams()
            if (specialty) qs.set('specialty', specialty)
            if (p > 1) qs.set('page', String(p))
            return `/artists${qs.toString() ? `?${qs}` : ''}`
          }}
        />

      </div>
    </div>
  )
}
