/**
 * [이벤트 상세 페이지] - /events/[id]
 */
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import { getTranslations, getLocale } from 'next-intl/server'
import type { CompanyFull } from '@/types/db'
import type { Metadata } from 'next'
import { formatDate, formatTimeRangeShort } from '@/lib/date'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('events')
    .select('title, description')
    .eq('id', id)
    .eq('is_published', true)
    .maybeSingle()

  if (!data) return { title: '이벤트 | OzKoStage' }
  const title = `${data.title} | OzKoStage`
  const description = (data.description as string | null)?.slice(0, 160) ?? 'OzKoStage에서 이벤트 정보를 확인하세요.'
  return {
    title,
    description,
    alternates: { canonical: `/events/${id}` },
    openGraph: { title, description, type: 'website' },
  }
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const t = await getTranslations('events')
  const tCommon = await getTranslations('common')
  const supabase = await createClient()

  const locale = await getLocale()
  const { data: event } = await supabase
    .from('events')
    .select(`
      id, title, description, event_date, event_time, event_end_time,
      venue, venue_address, location, fee, capacity, registration_url, image_url,
      is_published, created_at, company_id, host_name,
      companies ( id, name, slug, logo_url )
    `)
    .eq('id', id)
    .eq('is_published', true)
    .maybeSingle()

  if (!event) notFound()

  // 현재 로그인 유저가 이 이벤트의 극단 관리자인지 확인
  const { data: { user } } = await supabase.auth.getUser()
  let isCompanyAdmin = false
  // 극단 없는 이벤트(외부 주최)는 company_id 가 null 이다. 소속 극단이 없는 사용자의
  // company_id 도 null 이라, null === null 로 통과시키면 아무나 수정 버튼을 보게 된다.
  if (user && event.company_id) {
    const { data: profile } = await supabase
      .from('users')
      .select('company_id')
      .eq('id', user.id)
      .single()
    isCompanyAdmin = profile?.company_id === event.company_id
  }

  const eventDate = new Date(event.event_date + 'T00:00:00')
  const dateStr = formatDate(eventDate, locale, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
  const company = event.companies as unknown as CompanyFull | null

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-3xl mx-auto px-4 py-12">

        {/* 뒤로가기 */}
        <Link href="/events" className="inline-flex items-center gap-1 text-sm mb-6 hover:opacity-70 transition"
          style={{ color: colors.green }}>
          {t('backToList')}
        </Link>

        {/* 포스터 — 세로형이 대부분이라 잘라내지 않고 안에 맞춘다.
            가로형 배너를 올려도 위아래 여백만 생기고 잘리지는 않는다. */}
        {event.image_url && (
          <div className="relative rounded-2xl overflow-hidden mb-8 mx-auto max-w-sm"
            style={{ aspectRatio: '3/4', backgroundColor: colors.borderA44 }}>
            <Image src={event.image_url} alt={event.title} fill
              sizes="(max-width: 640px) 100vw, 384px" className="object-contain" />
          </div>
        )}

        {/* 배지 */}
        <div className="flex flex-wrap gap-2 mb-4">
          {event.fee && (
            <span className="text-sm px-3 py-1 rounded-full font-semibold"
              style={{ backgroundColor: colors.gold, color: colors.black }}>
              {event.fee === '0' ? '무료' : `AU$ ${event.fee}`}
            </span>
          )}
          {event.location && (
            <span className="text-sm px-3 py-1 rounded-full border"
              style={{ borderColor: colors.border, color: colors.blackLight }}>
              📍 {event.location}
            </span>
          )}
        </div>

        {/* 제목 */}
        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-3xl font-bold" style={{ color: colors.black }}>
            🎪 {event.title}
          </h1>
          {isCompanyAdmin && (
            <Link href={`/dashboard/company/events/${event.id}`}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition hover:opacity-70 flex-shrink-0"
              style={{ color: colors.greenText, borderColor: colors.greenText }}>
              ✏️ 이벤트 수정
            </Link>
          )}
        </div>

        {/* 핵심 정보 카드 */}
        <div className="border-2 rounded-2xl p-6 mb-8 space-y-3"
          style={{ borderColor: colors.border }}>

          <div className="flex items-start gap-3">
            <span className="text-xl">📅</span>
            <div>
              <div className="text-xs font-semibold mb-0.5" style={{ color: colors.blackLight }}>{t('dateLabel')}</div>
              <div className="font-medium" style={{ color: colors.black }}>{dateStr}</div>
            </div>
          </div>

          {event.event_time && (
            <div className="flex items-start gap-3">
              <span className="text-xl">🕐</span>
              <div>
                <div className="text-xs font-semibold mb-0.5" style={{ color: colors.blackLight }}>{t('timeLabel')}</div>
                <div className="font-medium" style={{ color: colors.black }}>
                  {formatTimeRangeShort(event.event_time, event.event_end_time)}
                </div>
              </div>
            </div>
          )}

          {event.venue && (
            <div className="flex items-start gap-3">
              <span className="text-xl">📌</span>
              <div>
                <div className="text-xs font-semibold mb-0.5" style={{ color: colors.blackLight }}>{t('venueLabel')}</div>
                <div className="font-medium" style={{ color: colors.black }}>{event.venue}</div>
                {event.venue_address && (
                  <div className="text-sm mt-0.5" style={{ color: colors.blackLight }}>{event.venue_address}</div>
                )}
              </div>
            </div>
          )}

          {event.capacity && (
            <div className="flex items-start gap-3">
              <span className="text-xl">👥</span>
              <div>
                <div className="text-xs font-semibold mb-0.5" style={{ color: colors.blackLight }}>{t('capacityLabel')}</div>
                <div className="font-medium" style={{ color: colors.black }}>{event.capacity}명</div>
              </div>
            </div>
          )}

          {/* 주최자 — 극단이면 극단 페이지로 연결하고, 외부 주최면 이름만 보여준다.
              둘 다 없으면 이 줄 자체를 그린다 */}
          {company ? (
            <div className="flex items-start gap-3">
              <span className="text-xl">🏛️</span>
              <div>
                <div className="text-xs font-semibold mb-0.5" style={{ color: colors.blackLight }}>{tCommon('company')}</div>
                <Link href={`/companies/${company.slug}`} className="font-medium hover:underline"
                  style={{ color: colors.green }}>
                  {company.name}
                </Link>
              </div>
            </div>
          ) : event.host_name ? (
            <div className="flex items-start gap-3">
              <span className="text-xl">🏛️</span>
              <div>
                <div className="text-xs font-semibold mb-0.5" style={{ color: colors.blackLight }}>{t('hostLabel')}</div>
                <div className="font-medium" style={{ color: colors.black }}>{event.host_name}</div>
              </div>
            </div>
          ) : null}
        </div>

        {/* 신청 버튼 */}
        {event.registration_url && (
          <a
            href={event.registration_url}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center py-3 rounded-xl font-bold text-white transition hover:opacity-80 mb-8"
            style={{ backgroundColor: colors.green }}>
            🎟️ {t('registrationBtn')}
          </a>
        )}

        {/* 소개 내용 */}
        {event.description && (
          <div className="border-t-2 pt-8" style={{ borderColor: colors.border }}>
            <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: colors.black }}>
              {event.description}
            </p>
          </div>
        )}

      </div>
    </div>
  )
}
