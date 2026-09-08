/**
 * [이벤트/행사 목록 페이지] - /events
 *
 * 극단이 등록한 이벤트/행사 목록을 보여주는 공개 페이지
 * - 필터: 전체 / 예정 / 지난 이벤트
 * - 서버사이드 페이지네이션 (PAGE_SIZE=15)
 */
import { createClient } from '@/lib/supabase/server'
import { logQueryError } from '@/lib/logError'
import Link from 'next/link'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import { getTranslations, getLocale } from 'next-intl/server'
import Pagination from '@/components/Pagination'
import EventLocationFilter from './_components/EventLocationFilter'
import { formatDateOnly, formatTimeRangeShort } from '@/lib/date'
import { eventHostLabel } from '@/lib/eventHost'

export const revalidate = 60

const PAGE_SIZE = 15

type Event = {
  id: string
  title: string
  description: string | null
  event_date: string
  event_time: string | null
  event_end_time: string | null
  venue: string | null
  location: string | null
  fee: string | null
  registration_url: string | null
  image_url: string | null
  /** 극단이 아닌 주최자. companies 가 null 일 때만 값이 있다 */
  host_name: string | null
  companies: { name: string; slug: string } | null
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; location?: string; page?: string }>
}) {
  const t = await getTranslations('events')
  const tCommon = await getTranslations('common')
  const locale = await getLocale()
  const { filter = 'upcoming', location = '', page: pageStr } = await searchParams
  const page = Math.max(1, parseInt(pageStr ?? '1', 10))
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const supabase = await createClient()
  const today = new Date().toISOString().slice(0, 10)

  let query = supabase
    .from('events')
    .select(`
      id, title, description, event_date, event_time, event_end_time, venue, location, fee,
      registration_url, image_url, host_name,
      companies ( name, slug )
    `, { count: 'exact' })
    .eq('is_published', true)
    .range(from, to)

  if (filter === 'upcoming') {
    query = query.gte('event_date', today).order('event_date', { ascending: true })
  } else if (filter === 'past') {
    query = query.lt('event_date', today).order('event_date', { ascending: false })
  } else {
    query = query.order('event_date', { ascending: true })
  }

  if (location) {
    query = query.eq('location', location)
  }

  const { data: eventsRaw, count, error: eventsErr } = await query
  logQueryError('events.list', eventsErr)
  const events = (eventsRaw ?? []) as unknown as Event[]
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  const buildHref = (p: number) => {
    const qs = new URLSearchParams()
    if (filter && filter !== 'upcoming') qs.set('filter', filter)
    if (location) qs.set('location', location)
    if (p > 1) qs.set('page', String(p))
    return `/events${qs.toString() ? `?${qs}` : ''}`
  }

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-5xl mx-auto px-4 py-12">
        <Link href="/" className="md:hidden text-sm hover:opacity-70 transition inline-flex items-center gap-1 mb-4"
          style={{ color: colors.green }}>← {tCommon('backHome')}</Link>

        {/* 헤더 */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-3" style={{ color: colors.black }}>🎪 {t('title')}</h1>
          <p style={{ color: colors.blackLight }}>{t('subtitle')}</p>
          <div className="w-16 h-1 rounded-full mx-auto mt-4" style={{ backgroundColor: colors.gold }}></div>
        </div>

        {/* 필터 탭 */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(['all', 'upcoming', 'past'] as const).map((f) => {
            const active = filter === f || (!filter && f === 'upcoming')
            const href = f === 'upcoming' ? `/events${location ? `?location=${encodeURIComponent(location)}` : ''}` : `/events?filter=${f}${location ? `&location=${encodeURIComponent(location)}` : ''}`
            return (
              <Link key={f} href={href}
                className="px-4 py-1.5 rounded-full text-sm font-medium border-2 transition hover:opacity-80"
                style={{
                  borderColor: active ? colors.green : colors.border,
                  backgroundColor: active ? colors.green : 'transparent',
                  color: active ? '#fff' : colors.blackLight,
                }}>
                {t(`filter${f.charAt(0).toUpperCase() + f.slice(1)}` as Parameters<typeof t>[0])}
              </Link>
            )
          })}

          {/* 지역 필터 */}
          <div className="ml-auto">
            <EventLocationFilter filter={filter} location={location} allLabel={t('filterAll')} />
          </div>
        </div>

        {/* 결과 수 */}
        {(count ?? 0) > 0 && (
          <p className="text-sm mb-5" style={{ color: colors.blackLight }}>
            {t('resultCount', { count: count ?? 0 })}
          </p>
        )}

        {/* 이벤트 목록 */}
        {events.length > 0 ? (
          <div className="space-y-4">
            {events.map((event) => (
              <Link key={event.id} href={`/events/${event.id}`}
                className="block border-2 rounded-2xl p-5 hover:border-green-400 transition group"
                style={{ borderColor: colors.border, backgroundColor: colors.background }}>
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">

                  {/* 날짜 블록 */}
                  <div className="flex-shrink-0 w-16 text-center rounded-xl py-2"
                    style={{ backgroundColor: colors.green + '18' }}>
                    <div className="text-xs font-semibold" style={{ color: colors.green }}>
                      {formatDateOnly(event.event_date, locale, { month: 'short' })}
                    </div>
                    <div className="text-2xl font-bold" style={{ color: colors.green }}>
                      {new Date(event.event_date + 'T00:00:00').getDate()}
                    </div>
                    <div className="text-xs" style={{ color: colors.blackLight }}>
                      {formatDateOnly(event.event_date, locale, { weekday: 'short' })}
                    </div>
                  </div>

                  {/* 포스터 썸네일 — 없는 이벤트는 지금 배치 그대로 둔다 */}
                  {event.image_url && (
                    <div className="relative flex-shrink-0 w-16 h-20 rounded-lg overflow-hidden"
                      style={{ backgroundColor: colors.borderA44 }}>
                      <Image src={event.image_url} alt={event.title} fill sizes="64px"
                        className="object-cover" />
                    </div>
                  )}

                  {/* 내용 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {event.fee && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: colors.gold + '55', color: colors.black }}>
                          {event.fee === '0' ? t('freeLabel') : `AU$ ${event.fee}`}
                        </span>
                      )}
                      {event.location && (
                        <span className="text-xs" style={{ color: colors.blackLight }}>
                          📍 {event.location}
                        </span>
                      )}
                    </div>

                    <h2 className="font-bold text-lg leading-snug mb-1 group-hover:opacity-70 transition line-clamp-1"
                      style={{ color: colors.black }}>
                      {event.title}
                    </h2>

                    <div className="flex flex-wrap gap-3 text-sm mb-2" style={{ color: colors.blackLight }}>
                      {event.event_time && (
                        <span>🕐 {formatTimeRangeShort(event.event_time, event.event_end_time)}</span>
                      )}
                      {event.venue && (
                        <span>📌 {event.venue}</span>
                      )}
                      {/* 극단이 없으면 직접 입력한 주최자, 그것도 없으면 아무것도 안 보여준다 */}
                      {eventHostLabel(event.companies?.name, event.host_name) && (
                        <span style={{ color: colors.green }}>
                          🏛️ {eventHostLabel(event.companies?.name, event.host_name)}
                        </span>
                      )}
                    </div>

                    {event.description && (
                      <p className="text-sm line-clamp-2" style={{ color: colors.blackLight }}>
                        {event.description}
                      </p>
                    )}
                  </div>

                  <div className="sm:self-center text-sm font-medium" style={{ color: colors.green }}>
                    {t('viewDetail')}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">🎪</div>
            <p className="text-lg font-medium mb-2" style={{ color: colors.black }}>{t('noResult')}</p>
            <p className="text-sm" style={{ color: colors.blackLight }}>{t('noResultHint')}</p>
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} buildHref={buildHref} />
      </div>
    </div>
  )
}
