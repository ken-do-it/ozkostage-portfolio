/**
 * [공연 목록 페이지] - /productions
 * 상태(status), 장르(genre), 정렬(sort) 필터 지원
 */
import { createClient } from '@/lib/supabase/server'
import { colors } from '@/lib/colors'
import { genreLabel } from '@/lib/genres'
import { sydneyDateString } from '@/lib/date'
import { logQueryError } from '@/lib/logError'
import ProductionCard from '@/components/cards/ProductionCard'
import Pagination from '@/components/Pagination'
import Link from 'next/link'
import { getTranslations, getLocale } from 'next-intl/server'

import type { Metadata } from 'next'

// 정적 metadata 는 로케일을 모른다. 영어 사용자에게도 한국어 제목·설명이 나가므로
// generateMetadata 로 바꿔 현재 로케일의 문구를 쓴다.
export async function generateMetadata(): Promise<Metadata> {
  const tm = await getTranslations('productions')
  return {
    title: tm('metaTitle'),
    description: tm('metaDescription'),
    alternates: { canonical: '/productions' },
  }
}

export const revalidate = 60

const PAGE_SIZE = 20

type ProductionWithCompany = {
  id: string
  title: string
  slug: string
  status: string
  genre: string | null
  performance_start: string | null
  performance_end: string | null
  venue: string | null
  poster_url: string | null
  ticket_price: string | null
  early_bird_price: string | null
  early_bird_deadline: string | null
  created_at: string
  is_published: boolean
  companies: { name: string; slug: string } | null
}

type DateSortGroup = 'ongoing' | 'upcoming' | 'completed' | 'unscheduled'

function getDateSortGroup(production: ProductionWithCompany, today: string): DateSortGroup {
  const start = production.performance_start?.slice(0, 10) ?? null
  const end = production.performance_end?.slice(0, 10) ?? null

  if (start && start > today) return 'upcoming'
  if (start && start <= today && end && end >= today) return 'ongoing'
  if (end && end < today) return 'completed'
  return 'unscheduled'
}

/**
 * 사용자가 실제로 공연을 찾는 순서로 정렬한다.
 * 진행 중 → 가까운 예정 공연 → 최근 종료 공연 → 날짜 미정 순이며,
 * 같은 날짜에는 최근 등록된 항목이 먼저 온다.
 */
function sortByUsefulPerformanceDate(
  productions: ProductionWithCompany[],
  today: string,
) {
  const groupOrder: Record<DateSortGroup, number> = {
    ongoing: 0,
    upcoming: 1,
    completed: 2,
    unscheduled: 3,
  }

  return productions.toSorted((a, b) => {
    const aGroup = getDateSortGroup(a, today)
    const bGroup = getDateSortGroup(b, today)
    const groupDifference = groupOrder[aGroup] - groupOrder[bGroup]
    if (groupDifference !== 0) return groupDifference

    const aStart = a.performance_start ?? ''
    const bStart = b.performance_start ?? ''
    const aEnd = a.performance_end ?? ''
    const bEnd = b.performance_end ?? ''

    if (aGroup === 'ongoing') {
      const endDifference = aEnd.localeCompare(bEnd)
      if (endDifference !== 0) return endDifference
    } else if (aGroup === 'upcoming') {
      const startDifference = aStart.localeCompare(bStart)
      if (startDifference !== 0) return startDifference
    } else if (aGroup === 'completed') {
      const endDifference = bEnd.localeCompare(aEnd)
      if (endDifference !== 0) return endDifference
    }

    return b.created_at.localeCompare(a.created_at)
  })
}


function buildHref(params: Record<string, string>, overrides: Record<string, string>) {
  const merged = { ...params, ...overrides }
  const qs = Object.entries(merged)
    .filter(([, v]) => v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&')
  return `/productions${qs ? `?${qs}` : ''}`
}

export default async function ProductionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; genre?: string; sort?: string; page?: string }>
}) {
  const t = await getTranslations('productions')
  const tCommon = await getTranslations('common')
  const locale = await getLocale()
  const { status = '', genre = '', sort = 'date', page: pageStr } = await searchParams
  const page = Math.max(1, parseInt(pageStr ?? '1', 10))
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1
  const supabase = await createClient()

  const STATUS_OPTIONS = [
    { key: '', label: t('statusAll') },
    { key: 'upcoming', label: t('statusUpcoming') },
    { key: 'ongoing', label: t('statusOngoing') },
    { key: 'completed', label: t('statusCompleted') },
  ]
  const SORT_OPTIONS = [
    { key: 'date', label: t('sortByDate') },
    { key: 'latest', label: t('sortByLatest') },
  ]

  // 장르 목록 동적 조회
  const { data: genreRows } = await supabase
    .from('productions')
    .select('genre')
    .eq('is_published', true)
    .not('genre', 'is', null)

  const genres = Array.from(
    new Set((genreRows ?? []).map(r => r.genre as string).filter(Boolean))
  ).sort()

  // 공연 목록 조회
  let query = supabase
    .from('productions')
    .select(`
      id, title, slug, status, genre,
      performance_start, performance_end, venue, poster_url,
      ticket_price, early_bird_price, early_bird_deadline, created_at,
      is_published,
      companies ( name, slug )
    `, { count: 'exact' })
    .eq('is_published', true)

  // 상태 필터: DB status 대신 날짜 기반으로 비교 (DB값이 오래된 경우에도 정확함)
  const todayStr = sydneyDateString()
  if (status === 'upcoming') {
    query = query.gt('performance_start', todayStr)
  } else if (status === 'ongoing') {
    query = query.lte('performance_start', todayStr).gte('performance_end', todayStr)
  } else if (status === 'completed') {
    query = query.lt('performance_end', todayStr)
  }

  if (genre) query = query.eq('genre', genre)

  const result = sort === 'latest'
    ? await query.order('created_at', { ascending: false }).range(from, to)
    : await query

  const { data: productionsRaw, count, error: productionsErr } = result
  logQueryError('productions.list', productionsErr)
  const queriedProductions = (productionsRaw ?? []) as unknown as ProductionWithCompany[]
  const productions = sort === 'latest'
    ? queriedProductions
    : sortByUsefulPerformanceDate(queriedProductions, todayStr).slice(from, to + 1)
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  // 필터 변경 시 page는 1로 리셋
  const currentParams = { status, genre, sort: sort === 'date' ? '' : sort, page: '' }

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

        {/* 필터 영역 */}
        <div className="mb-8 space-y-3">

          {/* 상태 필터 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold w-10" style={{ color: colors.blackLight }}>{t('filterStatus')}</span>
            {STATUS_OPTIONS.map(opt => {
              const active = status === opt.key
              return (
                <Link
                  key={opt.key}
                  href={buildHref(currentParams, { status: opt.key })}
                  className="px-3 py-1 rounded-full text-xs font-medium border-2 transition hover:opacity-80"
                  style={{
                    borderColor: active ? colors.green : colors.border,
                    backgroundColor: active ? colors.green : 'transparent',
                    color: active ? '#fff' : colors.blackLight,
                  }}>
                  {opt.label}
                </Link>
              )
            })}
          </div>

          {/* 장르 필터 */}
          {genres.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold w-10" style={{ color: colors.blackLight }}>{t('filterGenre')}</span>
              <Link
                href={buildHref(currentParams, { genre: '' })}
                className="px-3 py-1 rounded-full text-xs font-medium border-2 transition hover:opacity-80"
                style={{
                  borderColor: genre === '' ? colors.gold : colors.border,
                  backgroundColor: genre === '' ? colors.gold : 'transparent',
                  color: genre === '' ? colors.black : colors.blackLight,
                }}>
                {t('filterAll')}
              </Link>
              {genres.map(g => {
                const active = genre === g
                const label = genreLabel(g, locale)
                return (
                  <Link
                    key={g}
                    href={buildHref(currentParams, { genre: g })}
                    className="px-3 py-1 rounded-full text-xs font-medium border-2 transition hover:opacity-80"
                    style={{
                      borderColor: active ? colors.gold : colors.border,
                      backgroundColor: active ? colors.gold : 'transparent',
                      color: active ? colors.black : colors.blackLight,
                    }}>
                    {label}
                  </Link>
                )
              })}
            </div>
          )}

          {/* 정렬 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold w-10" style={{ color: colors.blackLight }}>{t('filterSort')}</span>
            {SORT_OPTIONS.map(opt => {
              const active = sort === opt.key
              return (
                <Link
                  key={opt.key}
                  href={buildHref(currentParams, { sort: opt.key === 'date' ? '' : opt.key })}
                  className="px-3 py-1 rounded-full text-xs font-medium border-2 transition hover:opacity-80"
                  style={{
                    borderColor: active ? colors.blue : colors.border,
                    backgroundColor: active ? colors.blue : 'transparent',
                    color: active ? '#fff' : colors.blackLight,
                  }}>
                  {opt.label}
                </Link>
              )
            })}
          </div>
        </div>

        {/* 결과 수 */}
        <p className="text-sm mb-5" style={{ color: colors.blackLight }}>
          {t('resultCount', { count: count ?? 0 })}
        </p>

        {productions.length > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {productions.map((p) => (
                <ProductionCard
                  locale={locale}
                  key={p.id}
                  {...p}
                  companyName={p.companies?.name}
                />
              ))}
            </div>
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              buildHref={(p) => buildHref({ ...currentParams, page: p === 1 ? '' : String(p) }, {})}
            />
          </>
        ) : (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">🎬</div>
            <p className="text-lg font-medium mb-2" style={{ color: colors.black }}>
              {t('noResult')}
            </p>
            <p className="text-sm" style={{ color: colors.blackLight }}>
              {t('noResultHint')}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}


