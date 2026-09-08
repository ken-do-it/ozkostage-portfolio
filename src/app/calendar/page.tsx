'use client'

/**
 * [공연 캘린더 페이지] - /calendar
 *
 * performance_schedules 기반으로 실제 공연 회차 날짜만 캘린더에 표시합니다.
 * - 회차가 등록된 날짜(주말)만 dot/텍스트 표시
 * - 날짜 클릭 시 해당 날 회차 패널 (회차 번호, 시간 포함)
 * - 모바일: 컬러 점 + 회차수, 데스크탑: 공연명 텍스트
 */
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { useTranslations, useLocale } from 'next-intl'
import { computeProductionStatus, getStatusBadge } from '@/lib/productionStatus'
import { formatTimeRangeShort } from '@/lib/date'
import { eventHostLabel } from '@/lib/eventHost'

interface Schedule {
  id: string
  show_date: string
  show_time: string | null
  show_end_time: string | null
  show_number: number | null
  productions: {
    id: string
    title: string
    slug: string
    status: string
    venue: string | null
    companies: { name: string; slug: string } | null
  } | null
}

interface CalendarEvent {
  id: string
  title: string
  event_date: string
  event_time: string | null
  event_end_time: string | null
  venue: string | null
  location: string | null
  /** 극단이 아닌 주최자. companies 가 null 일 때만 값이 있다 */
  host_name: string | null
  companies: { name: string; slug: string } | null
}

function toDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export default function CalendarPage() {
  const t = useTranslations('calendar')
  const tCommon = useTranslations('common')
  const locale = useLocale()
  const dateLocale = locale === 'ko' ? 'ko-KR' : 'en-AU'

  // 로케일 기반 요일/월 이름
  const DAY_NAMES = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(dateLocale, { weekday: 'short' }).format(new Date(2024, 0, i))
  )
  const getMonthName = (m: number) =>
    new Intl.DateTimeFormat(dateLocale, { month: 'long' }).format(new Date(2024, m, 1))

  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [supabase] = useState(createClient)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const fetchSchedules = useCallback(async (date: Date) => {
    setLoading(true)
    setSelectedDay(null)
    const y = date.getFullYear()
    const m = date.getMonth()
    const firstDay = toDateStr(y, m, 1)
    const lastDay = toDateStr(y, m, new Date(y, m + 1, 0).getDate())

    const [{ data: scheduleData }, { data: eventData }] = await Promise.all([
      supabase
        .from('performance_schedules')
        .select(`
          id, show_date, show_time, show_end_time, show_number,
          productions!inner ( id, title, slug, status, venue,
            performance_start, performance_end,
            companies ( name, slug )
          )
        `)
        .gte('show_date', firstDay)
        .lte('show_date', lastDay)
        .eq('productions.is_published', true)
        .order('show_date', { ascending: true })
        .order('show_time', { ascending: true }),
      supabase
        .from('events')
        .select(`id, title, event_date, event_time, event_end_time, venue, location, host_name, companies ( name, slug )`)
        .gte('event_date', firstDay)
        .lte('event_date', lastDay)
        .eq('is_published', true)
        .order('event_date', { ascending: true }),
    ])

    setSchedules((scheduleData ?? []) as unknown as Schedule[])
    setEvents((eventData ?? []) as unknown as CalendarEvent[])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    queueMicrotask(() => fetchSchedules(currentDate))
  }, [currentDate, fetchSchedules])

  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // 해당 날짜의 전체 회차 목록
  const getSchedulesForDate = (day: number) =>
    schedules.filter(s => s.show_date === toDateStr(year, month, day))

  // 해당 날짜의 이벤트 목록
  const getEventsForDate = (day: number) =>
    events.filter(e => e.event_date === toDateStr(year, month, day))

  // 캘린더 셀용 — 유니크 공연만 (중복 제거)
  const getUniqueProductionsForDate = (day: number) => {
    const seen = new Set<string>()
    return getSchedulesForDate(day).filter(s => {
      if (!s.productions?.id || seen.has(s.productions.id)) return false
      seen.add(s.productions.id)
      return true
    })
  }

  // DB의 status는 자동 갱신되지 않으므로 날짜로 계산한 상태를 쓴다.
  // 색·문구는 lib/productionStatus 한 곳에서만 정의한다.
  const badgeOf = (p?: { status?: string; performance_start?: string | null; performance_end?: string | null } | null) =>
    getStatusBadge(computeProductionStatus(p?.performance_start, p?.performance_end, p?.status ?? ''))

  const getStatusColor = (p?: Parameters<typeof badgeOf>[0]) => badgeOf(p).color
  const getStatusLabel = (p?: Parameters<typeof badgeOf>[0]) => badgeOf(p).short

  const today = new Date()
  const isToday = (day: number) =>
    today.getFullYear() === year && today.getMonth() === month && today.getDate() === day
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month

  const selectedSchedules = selectedDay ? getSchedulesForDate(selectedDay) : []
  const selectedEvents = selectedDay ? getEventsForDate(selectedDay) : []

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-5xl mx-auto px-4 py-12">
        <Link href="/" className="md:hidden text-sm hover:opacity-70 transition inline-flex items-center gap-1 mb-4"
          style={{ color: colors.green }}>← {tCommon('backHome')}</Link>

        {/* 헤더 */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-3" style={{ color: colors.black }}>{t('title')}</h1>
          <p style={{ color: colors.blackLight }}>{t('subtitle')}</p>
          <div className="w-16 h-1 rounded-full mx-auto mt-4" style={{ backgroundColor: colors.gold }} />
        </div>

        {/* 월 이동 */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
            className="px-4 py-2 rounded-lg border-2 text-sm font-medium transition hover:opacity-70"
            style={{ borderColor: colors.border, color: colors.black }}>
            {t('prev')}
          </button>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold" style={{ color: colors.black }}>
              {locale === 'ko' ? `${year}년 ${getMonthName(month)}` : `${getMonthName(month)} ${year}`}
            </h2>
            {!isCurrentMonth && (
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-3 py-1 rounded-full text-xs font-medium border transition hover:opacity-70"
                style={{ borderColor: colors.gold, color: colors.gold }}>
                {t('today')}
              </button>
            )}
          </div>
          <button
            onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
            className="px-4 py-2 rounded-lg border-2 text-sm font-medium transition hover:opacity-70"
            style={{ borderColor: colors.border, color: colors.black }}>
            {t('next')}
          </button>
        </div>

        {/* 범례 */}
        <div className="flex items-center gap-4 mb-4 text-xs" style={{ color: colors.blackLight }}>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: colors.blue }} /> {t('statusUpcoming')}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: colors.green }} /> {t('statusOngoing')}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: colors.blackLight }} /> {t('statusCompleted')}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: colors.red }} /> {t('eventLabel')}
          </span>
          <span className="ml-auto hidden md:block">{t('clickHint')}</span>
        </div>

        {/* 캘린더 그리드 */}
        <div className="rounded-2xl border-2 overflow-hidden mb-4 relative" style={{ borderColor: colors.border }}>
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl"
              style={{ backgroundColor: colors.background + 'cc' }}>
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: colors.green, borderTopColor: 'transparent' }} />
                <span className="text-xs" style={{ color: colors.blackLight }}>{tCommon('loading')}</span>
              </div>
            </div>
          )}

          {/* 요일 헤더 */}
          <div className="grid grid-cols-7">
            {DAY_NAMES.map((day, i) => (
              <div key={day} className="py-2 text-center text-xs font-semibold"
                style={{
                  backgroundColor: colors.borderA44,
                  color: i === 0 ? colors.red : i === 6 ? colors.blue : colors.blackLight
                }}>
                {day}
              </div>
            ))}
          </div>

          {/* 날짜 셀 */}
          <div className="grid grid-cols-7">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="border-t border-r h-16 md:h-24"
                style={{ borderColor: colors.borderA66 }} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const uniqueProds = getUniqueProductionsForDate(day)
              const showCount = getSchedulesForDate(day).length
              const dayEvents = getEventsForDate(day)
              const dayOfWeek = (firstDayOfMonth + i) % 7
              const isLastCol = dayOfWeek === 6
              const isSelected = selectedDay === day
              const hasShows = uniqueProds.length > 0
              const hasEvents = dayEvents.length > 0
              const hasAnything = hasShows || hasEvents

              return (
                <div
                  key={day}
                  onClick={() => hasAnything && setSelectedDay(isSelected ? null : day)}
                  className="border-t h-16 md:h-24 p-1 relative overflow-hidden transition"
                  style={{
                    borderColor: colors.borderA66,
                    borderRight: isLastCol ? 'none' : `1px solid ${colors.borderA66}`,
                    backgroundColor: isSelected
                      ? colors.gold + '22'
                      : isToday(day) ? colors.gold + '11' : 'transparent',
                    cursor: hasAnything ? 'pointer' : 'default',
                    outline: isSelected ? `2px solid ${colors.gold}` : 'none',
                    outlineOffset: '-2px',
                  }}>

                  {/* 날짜 숫자 */}
                  <span className="text-xs font-medium px-0.5"
                    style={{
                      color: dayOfWeek === 0 ? colors.red
                        : dayOfWeek === 6 ? colors.blue
                        : isToday(day) ? colors.gold
                        : colors.blackLight
                    }}>
                    {day}
                    {isToday(day) && (
                      <span className="ml-1 text-xs text-white px-1 rounded-full"
                        style={{ backgroundColor: colors.gold }}>
                        {t('today')}
                      </span>
                    )}
                  </span>

                  {/* 모바일: 색점 + 회차수 */}
                  {hasAnything && (
                    <div className="md:hidden flex items-center gap-0.5 mt-1 px-0.5 flex-wrap">
                      {uniqueProds.slice(0, 3).map(s => (
                        <span key={s.id} className="w-2 h-2 rounded-full inline-block"
                          style={{ backgroundColor: getStatusColor(s.productions) }} />
                      ))}
                      {dayEvents.slice(0, 2).map(e => (
                        <span key={e.id} className="w-2 h-2 rounded-full inline-block"
                          style={{ backgroundColor: colors.red }} />
                      ))}
                      {showCount > 1 && (
                        <span className="leading-none" style={{ color: colors.blackLight, fontSize: '9px' }}>
                          {t('showCount', { count: showCount })}
                        </span>
                      )}
                    </div>
                  )}

                  {/* 데스크탑: 공연명 + 이벤트명 */}
                  <div className="hidden md:block mt-0.5 space-y-0.5">
                    {uniqueProds.slice(0, 2).map(s => (
                      <div key={s.id}
                        className="block truncate text-xs px-1 py-0.5 rounded text-white leading-tight"
                        style={{ backgroundColor: getStatusColor(s.productions) }}>
                        {s.productions?.title}
                      </div>
                    ))}
                    {dayEvents.slice(0, uniqueProds.length >= 2 ? 0 : 2 - uniqueProds.length).map(e => (
                      <div key={e.id}
                        className="block truncate text-xs px-1 py-0.5 rounded text-white leading-tight"
                        style={{ backgroundColor: colors.red }}>
                        🎪 {e.title}
                      </div>
                    ))}
                    {(uniqueProds.length + dayEvents.length) > 2 && (
                      <p className="text-xs px-1" style={{ color: colors.blackLight }}>
                        +{uniqueProds.length + dayEvents.length - 2}
                      </p>
                    )}
                    {showCount > 1 && uniqueProds.length === 1 && dayEvents.length === 0 && (
                      <p className="text-xs px-1" style={{ color: colors.blackLight }}>
                        {t('showCount', { count: showCount })}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 선택된 날 회차 패널 */}
        {selectedDay && (
          <div className="rounded-2xl border-2 p-5 mb-6"
            style={{ borderColor: colors.gold, backgroundColor: colors.gold + '0a' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-base" style={{ color: colors.black }}>
                📅 {t('showsOnDate', {
                  month: month + 1,
                  day: selectedDay,
                  dayOfWeek: DAY_NAMES[new Date(toDateStr(year, month, selectedDay) + 'T00:00:00').getDay()]
                })}
              </h3>
              <button
                onClick={() => setSelectedDay(null)}
                className="text-xs px-2 py-1 rounded-lg border transition hover:opacity-70"
                style={{ borderColor: colors.border, color: colors.blackLight }}>
                {t('close')}
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {selectedEvents.map(e => {
                const eCompany = e.companies as { name: string; slug: string } | null
                return (
                  <div key={e.id}
                    className="flex items-center gap-3 p-3 rounded-xl border"
                    style={{ borderColor: colors.red + '44', backgroundColor: colors.red + '08' }}>
                    <div className="w-1.5 h-12 rounded-full flex-shrink-0"
                      style={{ backgroundColor: colors.red }} />
                    <div className="flex-1 min-w-0">
                      {/* 극단이 없으면 직접 입력한 주최자, 둘 다 없으면 줄 자체를 뺀다 */}
                      {eventHostLabel(eCompany?.name, e.host_name) && (
                        <p className="text-xs mb-0.5 truncate" style={{ color: colors.green }}>
                          🏛️ {eventHostLabel(eCompany?.name, e.host_name)}
                        </p>
                      )}
                      <p className="font-bold text-sm truncate" style={{ color: colors.black }}>{e.title}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        {e.event_time && (
                          <span className="text-xs" style={{ color: colors.blackLight }}>
                            🕐 {formatTimeRangeShort(e.event_time, e.event_end_time)}
                          </span>
                        )}
                        {e.venue && (
                          <span className="text-xs" style={{ color: colors.blackLight }}>📍 {e.venue}</span>
                        )}
                      </div>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full text-white flex-shrink-0"
                      style={{ backgroundColor: colors.red }}>
                      {t('eventLabel')}
                    </span>
                  </div>
                )
              })}
              {selectedSchedules.map(s => {
                const p = s.productions
                const pCompany = p?.companies as { name: string; slug: string } | null
                return (
                  <Link key={s.id} href={`/productions/${p?.slug ?? ''}`}
                    className="flex items-center gap-3 p-3 rounded-xl border hover:shadow-sm transition"
                    style={{ borderColor: colors.border, backgroundColor: colors.background }}>
                    <div className="w-1.5 h-12 rounded-full flex-shrink-0"
                      style={{ backgroundColor: getStatusColor(p) }} />
                    <div className="flex-1 min-w-0">
                      {pCompany && (
                        <p className="text-xs mb-0.5 truncate" style={{ color: colors.green }}>
                          🏛️ {pCompany.name}
                        </p>
                      )}
                      <p className="font-bold text-sm truncate" style={{ color: colors.black }}>{p?.title}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        {s.show_number && (
                          <span className="text-xs font-bold px-1.5 py-0.5 rounded-full text-white"
                            style={{ backgroundColor: colors.blue }}>
                            {t('showNumber', { number: s.show_number })}
                          </span>
                        )}
                        {s.show_time && (
                          <span className="text-xs" style={{ color: colors.blackLight }}>
                            🕐 {formatTimeRangeShort(s.show_time, s.show_end_time)}
                          </span>
                        )}
                        {p?.venue && (
                          <span className="text-xs" style={{ color: colors.blackLight }}>📍 {p.venue}</span>
                        )}
                      </div>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full text-white flex-shrink-0"
                      style={{ backgroundColor: getStatusColor(p) }}>
                      {getStatusLabel(p)}
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        {/* 이번 달 전체 회차 목록 */}
        <h3 className="text-lg font-bold mb-4" style={{ color: colors.black }}>
          {t('monthlySchedule', { month: getMonthName(month) })}
        </h3>

        {loading ? (
          <div className="text-center py-8">
            <p style={{ color: colors.blackLight }}>{t('loading')}</p>
          </div>
        ) : schedules.length > 0 ? (
          <div className="flex flex-col gap-3">
            {schedules.map(s => {
              const p = s.productions
              const pCompany = p?.companies as { name: string; slug: string } | null
              const dateObj = new Date(s.show_date + 'T00:00:00')
              const dayOfWeek = dateObj.getDay()
              const dayColor = dayOfWeek === 0 ? colors.red : dayOfWeek === 6 ? colors.blue : colors.blackLight
              return (
                <Link key={s.id} href={`/productions/${p?.slug ?? ''}`}
                  className="flex items-center gap-4 p-4 rounded-xl border-2 hover:shadow-sm transition"
                  style={{ borderColor: colors.border }}>
                  {/* 날짜 블록 */}
                  <div className="flex-shrink-0 text-center w-12">
                    <p className="text-lg font-bold leading-none" style={{ color: colors.black }}>
                      {dateObj.getDate()}
                    </p>
                    <p className="text-xs mt-0.5"
                      style={{ color: dayColor }}>
                      {DAY_NAMES[dateObj.getDay()]}
                    </p>
                  </div>
                  <div className="w-px h-10 flex-shrink-0" style={{ backgroundColor: colors.border }} />
                  <div className="flex-1 min-w-0">
                    {pCompany && (
                      <p className="text-xs mb-0.5" style={{ color: colors.green }}>🏛️ {pCompany.name}</p>
                    )}
                    <p className="font-bold text-sm truncate" style={{ color: colors.black }}>{p?.title}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      {s.show_number && (
                        <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: colors.blue }}>
                          {t('showNumber', { number: s.show_number })}
                        </span>
                      )}
                      {s.show_time && (
                        <span className="text-xs" style={{ color: colors.blackLight }}>
                          🕐 {formatTimeRangeShort(s.show_time, s.show_end_time)}
                        </span>
                      )}
                      {p?.venue && (
                        <span className="text-xs" style={{ color: colors.blackLight }}>· {p.venue}</span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full text-white flex-shrink-0"
                    style={{ backgroundColor: getStatusColor(p) }}>
                    {getStatusLabel(p)}
                  </span>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-12 rounded-xl border-2" style={{ borderColor: colors.border }}>
            <div className="text-4xl mb-3">📅</div>
            <p className="font-medium" style={{ color: colors.black }}>{t('noSchedule')}</p>
          </div>
        )}

      </div>
    </div>
  )
}
