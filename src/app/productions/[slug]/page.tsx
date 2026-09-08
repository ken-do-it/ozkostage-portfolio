import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import BookmarkButton from './BookmarkButton'
import ReviewSection from './ReviewSection'
import type { Metadata } from 'next'
import type { CompanyFull, ProductionMember } from '@/types/db'
import VideoEmbed, { type VideoInfo } from './VideoEmbed'
import PosterLightbox from './PosterLightbox'
import { computeProductionStatus, getStatusBadge, isEarlyBirdActive } from '@/lib/productionStatus'
import { genreLabel } from '@/lib/genres'
import TicketButton from './TicketButton'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCalendarDays,
  faClock,
  faLocationDot,
  faMasksTheater,
  faTicket,
} from '@fortawesome/free-solid-svg-icons'
import { formatDate, formatDateOnly, formatTimeRange } from '@/lib/date'
import { getLocale, getTranslations } from 'next-intl/server'
import AdSlot from '@/components/AdSlot'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('productions')
    .select('title, description, poster_url')
    .eq('slug', slug.trim())
    .eq('is_published', true)
    .maybeSingle()

  const t = await getTranslations('productionDetail')
  if (!data) return { title: `${t('metaTitleFallback')} | OzKoStage` }
  const title = `${data.title} | OzKoStage`
  const description = (data.description as string | null)?.slice(0, 160) ?? t('metaDescFallback')
  return {
    title,
    description,
    alternates: { canonical: `/productions/${slug}` },
    openGraph: {
      title,
      description,
      images: data.poster_url ? [{ url: data.poster_url as string }] : [],
      type: 'website',
    },
  }
}

/**
 * 출연진·스태프 카드.
 *
 * /artists/[id]는 `is_artist_public = true`인 사람만 보여준다. 공개를 선택하지 않은
 * 멤버에게 링크를 걸면 404가 난다 — 실제로 스태프 프로필을 누르면 그랬다.
 * 공개한 사람만 링크로 만들고 나머지는 표시만 한다.
 */
async function MemberCard({ member, avatarBg }: { member: ProductionMember; avatarBg: string }) {
  const t = await getTranslations('productionDetail')
  const u = member.users
  const body = (
    <>
      <div className="w-16 h-16 rounded-full overflow-hidden mb-2 border-2"
        style={{ borderColor: colors.border }}>
        {u?.profile_image_url ? (
          <Image src={u.profile_image_url} alt={u.name}
            width={64} height={64} className="object-cover w-full h-full" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xl"
            style={{ backgroundColor: avatarBg }}>
            {u?.name?.charAt(0) || '?'}
          </div>
        )}
      </div>
      <p className="text-sm font-semibold" style={{ color: colors.black }}>{u?.name}</p>
      {member.character_name && (
        <p className="text-xs mt-0.5" style={{ color: colors.green }}>{t('characterPrefix', { name: member.character_name })}</p>
      )}
      <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>{member.role_in_production}</p>
    </>
  )

  const base = 'flex flex-col items-center text-center'
  if (!u?.id || !u.is_artist_public) return <div className={base}>{body}</div>

  return (
    <Link href={`/artists/${u.id}`} className={`${base} hover:opacity-80 transition`}>
      {body}
    </Link>
  )
}

// 공연 상세 페이지 컴포넌트
export default async function ProductionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  // URL에서 슬러그 추출
  const { slug } = await params
  const supabase = await createClient()

  const locale = await getLocale()
  const t = await getTranslations('productionDetail')
  // 공연 정보 + 극단 정보 함께 조회
  const { data: production } = await supabase
    .from('productions')
    .select(`
      *, early_bird_price, early_bird_deadline,
      companies ( id, name, slug, contact_email, contact_phone, website_url, logo_url )
    `)
    .eq('slug', slug.trim())
    .eq('is_published', true)
    .single()

  // 공연이 없으면 404 페이지
  if (!production) notFound()

  const companyId = (production.companies as { id: string } | null)?.id

  // 서로 독립적인 조회는 병렬로 실행 (순차 대기 제거로 페이지 로드 단축)
  const [
    { data: schedules },
    { data: members },
    { data: openAuditions },
    { data: { user } },
  ] = await Promise.all([
    // 회차 정보
    supabase
      .from('performance_schedules')
      .select('id, show_date, show_time, show_end_time, show_number, notes')
      .eq('production_id', production.id)
      .order('show_date', { ascending: true })
      .order('show_time', { ascending: true }),
    // 출연진 / 스태프
    supabase
      .from('production_members')
      .select('id, role_in_production, member_type, character_name, users ( id, name, profile_image_url, is_artist_public )')
      .eq('production_id', production.id)
      .order('member_type', { ascending: true }),
    // 해당 극단의 모집 중인 오디션 (최대 3개)
    companyId
      ? supabase
          .from('auditions')
          .select('id, title, type, deadline')
          .eq('company_id', companyId)
          .eq('status', 'open')
          .eq('is_published', true)
          .order('created_at', { ascending: false })
          .limit(3)
      : Promise.resolve({ data: null }),
    // 현재 로그인 유저
    supabase.auth.getUser(),
  ])

  // 현재 로그인 유저가 이 공연의 극단 관리자인지 확인
  let isCompanyAdmin = false
  if (user) {
    const { data: profile } = await supabase
      .from('users')
      .select('company_id')
      .eq('id', user.id)
      .single()
    isCompanyAdmin = profile?.company_id === production.company_id
  }

  const company = production.companies as CompanyFull | null

  const effectiveStatus = computeProductionStatus(
    production.performance_start,
    production.performance_end,
    production.status
  )
  const badge = getStatusBadge(effectiveStatus)

  // 시드니 날짜 기준 — 서버(UTC)로 비교하면 마감일 당일에 홈과 다르게 보인다
  const isEarlyBird = isEarlyBirdActive(
    production.early_bird_price,
    production.early_bird_deadline
  )

  // 티켓 가격 표시 (숫자만 있으면 AU$ 자동 추가)
  const formatPrice = (price: string) => {
    if (!price) return null
    return price.includes('$') ? price : `AU$${price}`
  }

  // 홍보영상 URL 파싱 (썸네일 포함)
  const rawVideoInfos = ((production.promo_video_urls ?? []) as string[]).map((url) => {
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/)
    if (ytMatch) return {
      type: 'embed' as const, platform: 'youtube' as const,
      src: `https://www.youtube.com/embed/${ytMatch[1]}`,
      thumbnailUrl: `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`,
    }
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
    if (vimeoMatch) return {
      type: 'embed' as const, platform: 'vimeo' as const,
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      vimeoId: vimeoMatch[1], thumbnailUrl: undefined as string | undefined,
    }
    if (url.includes('instagram.com')) return { type: 'link' as const, platform: 'instagram' as const, src: url }
    return { type: 'link' as const, platform: 'other' as const, src: url }
  }).filter(Boolean)

  // Vimeo 썸네일 서버에서 fetch
  const videoInfos = await Promise.all(rawVideoInfos.map(async (info) => {
    if (info?.platform === 'vimeo' && 'vimeoId' in info && info.vimeoId) {
      try {
        const res = await fetch(`https://vimeo.com/api/oembed.json?url=https://vimeo.com/${info.vimeoId}`, { next: { revalidate: 3600 } })
        const data = await res.json()
        return { ...info, thumbnailUrl: data.thumbnail_url as string }
      } catch { return info }
    }
    return info
  }))

  // 회차 날짜별 그룹핑

  const schedulesByDate = schedules?.reduce((acc, s) => {
    if (!acc[s.show_date]) acc[s.show_date] = []
    acc[s.show_date].push(s)
    return acc
  }, {} as Record<string, typeof schedules>) ?? {}

  // '8월 15일 (금)' 같은 한국어 문법을 코드에 박아두면 영어로 바꿀 수 없다
  const formatScheduleDate = (dateStr: string) =>
    formatDateOnly(dateStr, locale, { month: 'long', day: 'numeric', weekday: 'short' })

  // 종료 시간이 있으면 '오후 2:00 ~ 오후 4:30', 없으면 시작 시각만
  const formatTime = (start: string | null, end: string | null = null) =>
    formatTimeRange(start, end, locale)

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* 뒤로가기 */}
        <Link href="/productions"
          className="text-sm hover:opacity-70 transition mb-6 inline-flex items-center gap-1"
          style={{ color: colors.blue }}>
          ← {t('backToList')}
        </Link>

        {/* 메인 섹션 - 포스터 + 공연 정보 */}
        <div className="flex flex-col md:flex-row gap-8 mb-10">

          {/* 왼쪽 - 포스터 */}
          <div className="md:w-72 flex-shrink-0">
            {production.poster_url ? (
              <PosterLightbox posterUrl={production.poster_url} alt={production.title} />
            ) : (
              <div className="rounded-2xl overflow-hidden border-2 aspect-[3/4] relative flex items-center justify-center"
                style={{ borderColor: colors.border, backgroundColor: colors.green + '11' }}>
                <div className="flex flex-col items-center gap-3">
                  <span className="text-6xl">🎬</span>
                  <span className="text-xs" style={{ color: colors.blackLight }}>{t('posterPending')}</span>
                </div>
              </div>
            )}
          </div>

          {/* 오른쪽 - 공연 정보 */}
          <div className="flex-1">

            {/* 극단명 */}
            {company && (
              <Link href={`/companies/${company.slug}`}
                className="inline-flex items-center gap-1 text-sm hover:opacity-70 transition mb-3"
                style={{ color: colors.green }}>
                <FontAwesomeIcon icon={faMasksTheater} aria-hidden="true" className="w-3.5" />
                {company.name}
              </Link>
            )}

            {/* 공연 제목 */}
            <div className="flex items-center gap-3 mb-3">
              <h1 className="text-3xl font-bold" style={{ color: colors.black }}>
                {production.title}
              </h1>
              {isCompanyAdmin && (
                <Link href={`/dashboard/company/productions/${production.id}`}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition hover:opacity-70 flex-shrink-0"
                  style={{ color: colors.green, borderColor: colors.green }}>
                  ✏️ {t('editProduction')}
                </Link>
              )}
            </div>

            {/* 상태 + 장르 배지 */}
            <div className="flex items-center gap-2 mb-6">
              <span className="text-xs px-3 py-1 rounded-full text-white"
                style={{ backgroundColor: badge.color }}>
                {badge.label}
              </span>
              {production.genre && (
                <span className="text-xs px-3 py-1 rounded-full"
                  style={{ backgroundColor: colors.gold + '33', color: colors.black }}>
                  {genreLabel(production.genre, locale)}
                </span>
              )}
            </div>

            {/* 공연 정보 테이블 */}
            <div className="rounded-xl border-2 overflow-hidden mb-6"
              style={{ borderColor: colors.border }}>

              {production.performance_start && (
                <div className="flex border-b" style={{ borderColor: colors.border }}>
                  <div className="w-28 px-4 py-3 text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
                    <span className="flex items-center gap-1.5">
                      <FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" className="w-3" />
                      {t('period')}
                    </span>
                  </div>
                  <div className="px-4 py-3 text-sm" style={{ color: colors.black }}>
                    {formatDate(production.performance_start, locale)}
                    {production.performance_end &&
                      ` ~ ${formatDate(production.performance_end, locale)}`}
                  </div>
                </div>
              )}

              {/* 회차별 실제 공연 날짜 */}
              {schedules && schedules.length > 0 && (
                <div className="flex border-b" style={{ borderColor: colors.border }}>
                  <div className="w-28 px-4 py-3 text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
                    <span className="flex items-center gap-1.5">
                      <FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" className="w-3" />
                      {t('schedule')}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex flex-col gap-2">
                    {Object.entries(schedulesByDate).map(([date, shows]) => (
                      <div key={date} className="flex items-start gap-2 text-sm">
                        <span className="font-medium flex-shrink-0" style={{ color: colors.black }}>
                          {formatScheduleDate(date)}
                        </span>
                        <span style={{ color: colors.blackLight }}>
                          {shows!.map(s => formatTime(s.show_time, s.show_end_time)).filter(Boolean).join(' / ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {production.venue && (
                <div className="flex border-b" style={{ borderColor: colors.border }}>
                  <div className="w-28 px-4 py-3 text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
                    <span className="flex items-center gap-1.5">
                      <FontAwesomeIcon icon={faLocationDot} aria-hidden="true" className="w-3" />
                      {t('venue')}
                    </span>
                  </div>
                  <div className="px-4 py-3 text-sm" style={{ color: colors.black }}>
                    {production.venue}
                    {production.venue_address && (
                      <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                        {production.venue_address}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {production.duration_minutes && (
                <div className="flex border-b" style={{ borderColor: colors.border }}>
                  <div className="w-28 px-4 py-3 text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
                    <span className="flex items-center gap-1.5">
                      <FontAwesomeIcon icon={faClock} aria-hidden="true" className="w-3" />
                      {t('runtime')}
                    </span>
                  </div>
                  <div className="px-4 py-3 text-sm" style={{ color: colors.black }}>
                    {t('runtimeMinutes', { minutes: production.duration_minutes })}
                  </div>
                </div>
              )}

              {(production.ticket_price || production.ticket_price_on_link || production.student_price || (isEarlyBird && production.early_bird_price)) && (
                <div className="flex">
                  <div className="w-28 px-4 py-3 text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
                    <span className="flex items-center gap-1.5">
                      <FontAwesomeIcon icon={faTicket} aria-hidden="true" className="w-3" />
                      {t('ticketPrice')}
                    </span>
                  </div>
                  <div className="px-4 py-3 flex flex-col gap-1.5">
                    {production.ticket_price_on_link ? (
                      // 가격을 링크에서 확인하라고만 안내하고 링크가 없으면 막다른 길이 된다
                      production.ticket_url ? (
                        <TicketButton
                          productionId={production.id}
                          productionTitle={production.title}
                          variant="link"
                        >
                          🔗 {t('priceOnLink')}
                        </TicketButton>
                      ) : (
                        <span className="text-sm font-bold" style={{ color: colors.green }}>
                          🔗 {t('priceOnLink')}
                        </span>
                      )
                    ) : (
                      <>
                        {isEarlyBird && production.early_bird_price && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs px-2 py-0.5 rounded-full font-bold"
                              style={{ backgroundColor: colors.gold, color: colors.black }}>
                              {t('earlyBird')}
                            </span>
                            <span className="text-sm font-bold" style={{ color: colors.staff }}>
                              {formatPrice(production.early_bird_price)}
                            </span>
                            <span className="text-xs" style={{ color: colors.blackLight }}>
                              (~{formatDate(production.early_bird_deadline, locale)})
                            </span>
                          </div>
                        )}
                        {production.ticket_price && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs" style={{ color: colors.blackLight }}>{t('priceGeneral')}</span>
                            <span className={`text-sm font-bold ${isEarlyBird && production.early_bird_price ? 'line-through opacity-50' : ''}`}
                              style={{ color: colors.green }}>
                              {formatPrice(production.ticket_price)}
                            </span>
                          </div>
                        )}
                        {production.student_price && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs" style={{ color: colors.blackLight }}>{t('priceStudent')}</span>
                            <span className="text-sm font-bold" style={{ color: colors.blue }}>
                              {formatPrice(production.student_price)}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 티켓 구매 버튼 */}
            {production.ticket_url ? (
              <TicketButton
                productionId={production.id}
                productionTitle={production.title}
              />
            ) : (
              <div className="w-full text-center px-6 py-4 rounded-xl text-base font-bold"
                style={{ backgroundColor: colors.border, color: colors.blackLight }}>
                {t('ticketPending')}
              </div>
            )}

            {/* 티켓 QR코드 */}
            {production.ticket_qr_url && (
              <div className="rounded-xl border-2 p-4 text-center"
                style={{ borderColor: colors.border }}>
                <p className="text-xs font-semibold mb-3" style={{ color: colors.blackLight }}>
                  📱 {t('qrTicket')}
                </p>
                <div className="flex justify-center">
                  <Image
                    src={production.ticket_qr_url}
                    alt={t('qrAlt')}
                    width={160}
                    height={160}
                    className="object-contain rounded-lg"
                  />
                </div>
              </div>
            )}

            {/* 찜하기 버튼 */}
            <BookmarkButton productionId={production.id} />

          </div>
        </div>

        {/* 출연진 / 스태프 */}
        {members && members.length > 0 && (() => {
          const typedMembers = members as unknown as ProductionMember[]
          const cast = typedMembers.filter(m => m.member_type === 'cast')
          const staff = typedMembers.filter(m => m.member_type === 'staff')
          return (
            <>
              <div className="h-px mb-10" style={{ backgroundColor: colors.border }} />
              <section className="mb-10">
                <h2 className="text-xl font-bold mb-6" style={{ color: colors.black }}>👥 {t('castAndStaff')}</h2>
                {cast.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-sm font-bold mb-4 px-1" style={{ color: colors.blackLight }}>{t('cast')}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {cast.map((m) => (
                        <MemberCard key={m.id} member={m} avatarBg={colors.green + '22'} />
                      ))}
                    </div>
                  </div>
                )}
                {staff.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold mb-4 px-1" style={{ color: colors.blackLight }}>{t('staff')}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {staff.map((m) => (
                        <MemberCard key={m.id} member={m} avatarBg={colors.blue + '22'} />
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </>
          )
        })()}

        {/* 구분선 */}
        <div className="h-px mb-10" style={{ backgroundColor: colors.border }}></div>

        {/* 홍보 영상 */}
        {videoInfos.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xl font-bold mb-4" style={{ color: colors.black }}>🎬 {t('promoVideo')}</h2>
            <div className="flex flex-wrap gap-4">
              {videoInfos.map((info, i) => (
                <VideoEmbed key={i} info={info as VideoInfo} />
              ))}
            </div>
          </div>
        )}

        {/* 하단 섹션 - 공연 소개 + 극단 정보 */}
        <div className="flex flex-col md:flex-row gap-8">

          {/* 공연 소개 */}
          <div className="flex-1">
            <h2 className="text-xl font-bold mb-4" style={{ color: colors.black }}>
              {t('about')}
            </h2>
            {production.description ? (
              <p className="text-sm leading-relaxed whitespace-pre-line"
                style={{ color: colors.blackLight }}>
                {production.description}
              </p>
            ) : (
              <p className="text-sm" style={{ color: colors.blackLight }}>
                {t('aboutPending')}
              </p>
            )}
          </div>

          {/* 극단 정보 카드 */}
          {company && (
            <div className="md:w-64">
              <h2 className="text-xl font-bold mb-4" style={{ color: colors.black }}>
                {t('hostCompany')}
              </h2>
              <div className="rounded-xl border-2 p-5"
                style={{ borderColor: colors.border }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 border"
                    style={{ borderColor: colors.border, backgroundColor: colors.green + '15' }}>
                    {company.logo_url ? (
                      <Image src={company.logo_url} alt={company.name}
                        width={48} height={48} className="object-cover w-full h-full" />
                    ) : (
                      <span className="text-2xl">🎭</span>
                    )}
                  </div>
                  <div>
                    <p className="font-bold" style={{ color: colors.black }}>{company.name}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  {company.contact_email && (
                    <a href={`mailto:${company.contact_email}`}
                      className="flex items-center gap-2 text-xs hover:opacity-70 transition"
                      style={{ color: colors.blackLight }}>
                      ✉️ {company.contact_email}
                    </a>
                  )}
                  {company.contact_phone && (
                    <p className="flex items-center gap-2 text-xs"
                      style={{ color: colors.blackLight }}>
                      📞 {company.contact_phone}
                    </p>
                  )}
                  {company.website_url && (
                    <a href={company.website_url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-2 text-xs hover:opacity-70 transition"
                      style={{ color: colors.blue }}>
                      🌐 {t('website')}
                    </a>
                  )}
                </div>

                <Link href={`/companies/${company.slug}`}
                  className="block text-center text-xs px-4 py-2 rounded-lg border transition hover:opacity-70"
                  style={{ color: colors.green, borderColor: colors.green }}>
                  {t('viewCompany')} →
                </Link>
              </div>

              {/* 진행 중인 오디션 */}
              {openAuditions && openAuditions.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-sm font-bold mb-2" style={{ color: colors.black }}>{t('openAuditions')}</h3>
                  <div className="flex flex-col gap-2">
                    {openAuditions.map((a) => {
                      const TYPE_LABEL: Record<string, { label: string; color: string }> = {
                        cast:  { label: t('auditionCast'),  color: colors.blue },
                        staff: { label: t('auditionStaff'), color: colors.staff },
                        both:  { label: t('auditionBoth'),  color: colors.green },
                      }
                      // 번역 함수 t 와 이름이 겹치지 않도록 typeBadge 로 둔다
                      const typeBadge = a.type ? (TYPE_LABEL[a.type] ?? { label: a.type, color: colors.blackLight }) : null
                      return (
                        <Link key={a.id} href={`/auditions/${a.id}`}
                          className="rounded-xl border-2 p-3 hover:shadow-sm transition"
                          style={{ borderColor: colors.border }}>
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            {typeBadge && (
                              <span className="text-xs px-2 py-0.5 rounded-full font-medium text-white"
                                style={{ backgroundColor: typeBadge.color }}>
                                {typeBadge.label}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold" style={{ color: colors.black }}>{a.title}</p>
                          {a.deadline && (
                            <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                              {t('deadlinePrefix', { date: formatDate(a.deadline, locale) })}
                            </p>
                          )}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 회차 정보 */}
        {schedules && schedules.length > 0 && (
          <>
            <div className="h-px my-10" style={{ backgroundColor: colors.border }} />
            <section>
              <h2 className="text-xl font-bold mb-5" style={{ color: colors.black }}>🗓️ {t('performances')}</h2>
              <div
                className="grid gap-4"
                style={{
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))',
                  maxWidth: Object.keys(schedulesByDate).length === 2 ? '800px' : undefined,
                  marginInline: 'auto',
                }}
              >
                {Object.entries(schedulesByDate).map(([dateString, dateSchedules]) => {
                  const date = new Date(dateString + 'T00:00:00')
                  const day = formatDate(date, locale, { weekday: 'long' })
                  const isSaturday = date.getDay() === 6
                  const isSunday = date.getDay() === 0
                  const isPast = date < new Date(new Date().toDateString())
                  const dayColor = isSaturday ? colors.blue : isSunday ? colors.red : colors.black
                  const groupBorderColor = isSaturday
                    ? '#0071e355'
                    : isSunday
                      ? '#ff3b3055'
                      : colors.borderA88
                  const groupBackgroundColor = isSaturday
                    ? '#0071e308'
                    : isSunday
                      ? '#ff3b3008'
                      : colors.borderA22
                  const orderedSchedules = dateSchedules.toSorted((a, b) =>
                    (a.show_number ?? Number.MAX_SAFE_INTEGER) -
                    (b.show_number ?? Number.MAX_SAFE_INTEGER)
                  )

                  return (
                    <div key={dateString}
                      className="w-full max-w-sm min-w-0 justify-self-center rounded-2xl border-2 p-4"
                      style={{ borderColor: groupBorderColor, backgroundColor: groupBackgroundColor }}>
                      <div className="mb-4 rounded-xl px-3 py-3 text-center"
                        style={{ backgroundColor: groupBackgroundColor }}>
                        <p className="text-sm font-semibold" style={{ color: colors.blackLight }}>
                          {formatDate(date, locale, { month: 'long', day: 'numeric' })}
                        </p>
                        <p className="text-lg font-bold"
                          style={{ color: dayColor }}>
                          {day}
                        </p>
                      </div>

                      <div className="flex flex-col gap-3">
                        {orderedSchedules.map((schedule) => (
                          <div key={schedule.id}
                            className="flex min-h-20 items-center gap-4 rounded-xl border-2 px-4 py-3"
                            style={{ borderColor: groupBorderColor, backgroundColor: colors.background, opacity: isPast ? 0.5 : 1 }}>
                            <div className="min-w-0 flex-1">
                              {schedule.show_number && (
                                <p className="text-base mb-0.5 font-bold" style={{ color: dayColor }}>
                                  {t('showNumber', { number: schedule.show_number })}
                                </p>
                              )}
                              <p className="text-lg font-semibold" style={{ color: colors.black }}>
                                {schedule.show_time ? formatTime(schedule.show_time, schedule.show_end_time) : t('timeTbd')}
                              </p>
                              {schedule.notes && (
                                <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>{schedule.notes}</p>
                              )}
                            </div>
                            {isPast && (
                              <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                                style={{ backgroundColor: colors.border, color: colors.blackLight }}>{t('ended')}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          </>
        )}

        {/* 구분선 */}
        <div className="h-px my-10" style={{ backgroundColor: colors.border }}></div>

        {/* 광고 — 승인 전에는 아무것도 렌더되지 않는다 */}
        <AdSlot slot="0000000000" className="my-8" />

        {/* 리뷰 섹션 */}
        <ReviewSection productionId={production.id} />

      </div>
    </div>
  )
}
