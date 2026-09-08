/**
 * [아티스트 프로필 페이지] - /artists/[id]
 */
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import PortfolioGallery from '@/components/PortfolioGallery'
import ProfileAvatar from '@/components/ProfileAvatar'
import type { Metadata } from 'next'
import type { CompanyBrief } from '@/types/db'
import { computeProductionStatus, getStatusBadge } from '@/lib/productionStatus'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatDate } from '@/lib/date'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const admin = createAdminClient()
  const { data } = await admin
    .from('users')
    .select('name, bio, profile_image_url')
    .eq('id', id)
    .eq('is_artist_public', true)
    .maybeSingle()

  const tMeta = await getTranslations('artists')
  if (!data) return { title: tMeta('detailMetaTitle') }
  const title = `${data.name} | OzKoStage`
  const description = (data.bio as string | null)?.slice(0, 160) ?? tMeta('detailMetaDescription')
  return {
    title,
    description,
    alternates: { canonical: `/artists/${id}` },
    openGraph: {
      title,
      description,
      images: data.profile_image_url ? [{ url: data.profile_image_url as string }] : [],
      type: 'website',
    },
  }
}

type ProductionMember = {
  role_in_production: string
  member_type: string
  character_name: string | null
  productions: {
    id: string
    title: string
    slug: string
    status: string
    performance_start: string | null
    performance_end: string | null
    companies: { name: string; slug: string } | null
  } | null
}

export default async function ArtistProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const locale = await getLocale()
  const t = await getTranslations('artists')
  const supabase = await createClient()
  const admin = createAdminClient()

  // 공개 여부와 무관하게 먼저 조회한다. 비공개라고 404를 주면 "없는 사람"과
  // "공개하지 않은 사람"이 구분되지 않아, 링크를 타고 온 사람이 이유를 알 수 없다.
  const { data: artist } = await admin
    .from('users')
    .select(`
      id, name, bio, profile_image_url, is_artist_public,
      instagram_url, website_url, specialty, companies ( name, slug )
    `)
    .eq('id', id)
    .maybeSingle()

  if (!artist) notFound()

  const { data: { user: viewer } } = await supabase.auth.getUser()
  const isOwnProfile = viewer?.id === id

  // 비공개 프로필은 본인에게만 보여준다
  if (!artist.is_artist_public && !isOwnProfile) {
    return (
      <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <p className="text-4xl mb-4">🔒</p>
          <h1 className="text-xl font-bold mb-2" style={{ color: colors.black }}>
            {t('privateTitle')}
          </h1>
          <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
            {t('privateDesc', { name: artist.name })}
          </p>
          <Link href="/artists"
            className="text-sm hover:opacity-70 transition"
            style={{ color: colors.green }}>
            ← 아티스트 목록으로
          </Link>
        </div>
      </div>
    )
  }

  // 서로 독립적인 조회는 병렬로 실행 (순차 대기 제거로 페이지 로드 단축)
  // 포트폴리오 컬럼이 없을 수도 있으므로 실패 시 빈 값으로 폴백
  const [portfolioRes, { data: contact }, { data: membersRaw }] = await Promise.all([
    admin.from('users').select('portfolio_urls').eq('id', id).single().then(
      (r) => r,
      () => ({ data: null }),
    ),
    // 공개 프로필의 연락처는 이 서버 컴포넌트에서만 조회한다.
    // 브라우저용 anon 키에 artist_contacts 뷰를 열어두면 공개 아티스트 전원의
    // 연락처를 REST로 한 번에 내려받을 수 있다. 화면에는 그대로 표시하되,
    // 공개 여부를 다시 확인한 뒤 서버 전용 클라이언트로 한 사람만 가져온다.
    // 본인이 비공개 프로필을 보는 경우에는 기존 user_contacts 경로를 유지한다.
    isOwnProfile
      ? supabase.from('user_contacts').select('email, phone').eq('id', id).maybeSingle()
      : admin
          .from('users')
          .select('email, phone')
          .eq('id', id)
          .eq('is_artist_public', true)
          .maybeSingle(),
    supabase
      .from('production_members')
      .select(`
        role_in_production, member_type, character_name,
        productions (
          id, title, slug, status, performance_start, performance_end,
          companies ( name, slug )
        )
      `)
      .eq('user_id', id)
      .order('created_at', { ascending: false }),
  ])

  const portfolioUrls: string[] = (portfolioRes?.data as { portfolio_urls?: string[] | null } | null)?.portfolio_urls ?? []
  const isOwn = isOwnProfile
  const members = (membersRaw ?? []) as unknown as ProductionMember[]

  const company = artist.companies as unknown as CompanyBrief | null
  const artistEmail = contact?.email ?? null
  const artistPhone = contact?.phone ?? null
  const artistSpecialty = (artist as unknown as { specialty?: string[] | null }).specialty ?? []

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>

      {/* 배너 */}
      <div className="h-28 flex items-center justify-center"
        style={{ backgroundColor: colors.gold + '18' }}>
        <span className="text-5xl">🎭</span>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">

        {/* 상단 네비 */}
        <div className="flex items-center justify-between mb-6 -mt-2">
          <Link href="/artists"
            className="text-sm hover:opacity-70 transition inline-flex items-center gap-1"
            style={{ color: colors.green }}>
            ← 아티스트 목록으로
          </Link>
          {isOwn && (
            <Link href="/dashboard/profile"
              className="px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition hover:opacity-70"
              style={{ color: colors.green, borderColor: colors.green }}>
              {t('editProfile')}
            </Link>
          )}
        </div>

        {/* 본인만 볼 수 있는 상태임을 알린다 */}
        {isOwn && !artist.is_artist_public && (
          <div className="rounded-xl border-2 p-4 mb-6 flex items-start gap-3"
            style={{ borderColor: colors.gold, backgroundColor: colors.gold + '14' }}>
            <span className="text-lg leading-none">🔒</span>
            <div>
              <p className="text-sm font-bold mb-0.5" style={{ color: colors.black }}>
                {t('ownerPrivateTitle')}
              </p>
              <p className="text-xs" style={{ color: colors.blackLight }}>
                {t('ownerPrivateDesc')}
              </p>
            </div>
          </div>
        )}

        {/* 프로필 헤더 */}
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          {/* 프로필 이미지 (클릭 시 라이트박스) */}
          <ProfileAvatar imageUrl={artist.profile_image_url} name={artist.name} />

          {/* 이름 + 소속 + 배지 */}
          <div className="flex flex-col justify-center gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
                {artist.name}
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: colors.gold, color: colors.black }}>
                아티스트
              </span>
            </div>
            {company && (
              <Link href={`/companies/${company.slug}`}
                className="text-sm hover:opacity-70 transition"
                style={{ color: colors.green }}>
                🏛️ {company.name}
              </Link>
            )}
            {artistSpecialty.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {artistSpecialty.map((s) => (
                  <span key={s} className="text-xs px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: colors.gold + '33', color: colors.black }}>
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 포트폴리오 사진 그리드 */}
        {portfolioUrls.length > 0 && (
          <section className="mb-8">
            <h2 className="text-lg font-bold mb-3" style={{ color: colors.black }}>{t('portfolioHeading')}</h2>
            <PortfolioGallery urls={portfolioUrls} />
          </section>
        )}

        {/* 자기소개 */}
        {artist.bio && (
          <section className="mb-8">
            <h2 className="text-lg font-bold mb-3" style={{ color: colors.black }}>{t('bioHeading')}</h2>
            <p className="text-sm leading-relaxed whitespace-pre-line"
              style={{ color: colors.blackLight }}>
              {artist.bio}
            </p>
          </section>
        )}

        {/* 참여 작품 타이틀 */}
        <h2 className="text-lg font-bold mb-4" style={{ color: colors.black }}>{t('creditsHeading')}</h2>

        <div className="flex flex-col md:flex-row gap-8 md:items-stretch">

          {/* 왼쪽 - 공연 이력 */}
          <div className="flex-1">

            {/* 참여 작품 */}
            <section className="h-full">
              {members.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {members.map((member, idx) => {
                    const prod = member.productions
                    if (!prod) return null
                    // DB의 status는 자동 갱신되지 않아 종료된 공연이 '공연중'으로 남는다
                    const badge = getStatusBadge(
                      computeProductionStatus(prod.performance_start, prod.performance_end, prod.status)
                    )
                    const prodCompany = prod.companies as { name: string; slug: string } | null
                    return (
                      <Link key={idx} href={`/productions/${prod.slug}`}
                        className="flex items-center gap-4 p-4 rounded-xl border-2 hover:shadow-sm transition"
                        style={{ borderColor: colors.border }}>
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                          style={{ backgroundColor: colors.green + '22' }}>
                          🎬
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-xs px-2 py-0.5 rounded-full text-white"
                              style={{ backgroundColor: badge.color }}>
                              {badge.short}
                            </span>
                            <span className="text-xs px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: colors.border, color: colors.blackLight }}>
                              {member.member_type === 'cast' ? t('roleCast') : t('roleStaff')}
                            </span>
                          </div>
                          <p className="font-bold text-sm" style={{ color: colors.black }}>{prod.title}</p>
                          <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                            {member.role_in_production}
                            {member.character_name && ` (${member.character_name})`}
                            {prodCompany && ` · ${prodCompany.name}`}
                          </p>
                          {prod.performance_start && (
                            <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                              {formatDate(prod.performance_start, locale)}
                              {prod.performance_end &&
                                ` ~ ${formatDate(prod.performance_end, locale)}`}
                            </p>
                          )}
                        </div>
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center rounded-xl border-2"
                  style={{ borderColor: colors.border }}>
                  <p className="text-sm" style={{ color: colors.blackLight }}>
                    {t('noCredits')}
                  </p>
                </div>
              )}
            </section>

          </div>

          {/* 오른쪽 - 연락처 카드 */}
          <div className="md:w-56">
            <div className="rounded-xl border-2 p-5 h-full"
              style={{ borderColor: colors.border }}>
              <h3 className="font-bold text-sm mb-3" style={{ color: colors.black }}>{t('contactHeading')}</h3>
              <div className="space-y-2">
                {artistPhone && (
                  <p className="text-xs" style={{ color: colors.blackLight }}>
                    📞 {artistPhone}
                  </p>
                )}
                {artistEmail && (
                  <a href={`mailto:${artistEmail}`}
                    className="flex items-center gap-1 text-xs hover:opacity-70 transition"
                    style={{ color: colors.blackLight }}>
                    ✉️ {artistEmail}
                  </a>
                )}
                {artist.instagram_url && (
                  <a href={artist.instagram_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs hover:opacity-70 transition"
                    style={{ color: colors.blackLight }}>
                    {t('instagram')}
                  </a>
                )}
                {artist.website_url && (
                  <a href={artist.website_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs hover:opacity-70 transition"
                    style={{ color: colors.blue }}>
                    {t('website')}
                  </a>
                )}
                {!artistPhone && !artistEmail && !artist.instagram_url && !artist.website_url && (
                  <p className="text-xs" style={{ color: colors.blackLight }}>
                    {t('noContact')}
                  </p>
                )}
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
