/**
 * [극단 상세 페이지] - /companies/[slug]
 *
 * 특정 극단의 상세 정보 페이지입니다.
 * URL의 slug로 극단을 조회하며, 없거나 비활성이면 404 페이지를 표시합니다.
 * - 극단 기본 정보 (이름, 설립연도, 소개, 연락처)
 * - 해당 극단의 공연 작품 목록 (최근 6개)
 * - 현재 모집중인 오디션 목록 (최근 3개)
 */
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import type { Metadata } from 'next'
import ApplyButton from './ApplyButton'
import { computeProductionStatus, getStatusBadge } from '@/lib/productionStatus'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatDate } from '@/lib/date'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('companies')
    .select('name, description, logo_url')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()

  const tMeta = await getTranslations('companies')
  if (!data) return { title: tMeta('detailMetaTitle') }
  const title = `${data.name} | OzKoStage`
  const description = (data.description as string | null)?.slice(0, 160) ?? tMeta('detailMetaDescription')
  return {
    title,
    description,
    alternates: { canonical: `/companies/${slug}` },
    openGraph: {
      title,
      description,
      images: data.logo_url ? [{ url: data.logo_url as string }] : [],
      type: 'website',
    },
  }
}

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }> // Next.js 동적 라우트 파라미터
}) {
  const { slug } = await params
  const supabase = await createClient()
  const admin = createAdminClient()

  const locale = await getLocale()
  const t = await getTranslations('companies')
  // slug로 극단 조회 (비활성 극단은 공개 페이지에 표시하지 않음)
  const { data: company } = await supabase
    .from('companies')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  // 극단을 찾지 못하면 Next.js 기본 404 페이지로 이동
  if (!company) notFound()

  // 서로 독립적인 조회는 병렬로 실행 (순차 대기 제거로 페이지 로드 단축)
  const [
    { data: { user } },
    { data: productions },
    { data: adminProfile },
    { data: auditions },
  ] = await Promise.all([
    // 현재 로그인 유저
    supabase.auth.getUser(),
    // 해당 극단의 공연 목록 (최근 6개, 최신순, 공개된 것만)
    supabase
      .from('productions')
      .select('id, title, slug, performance_start, performance_end, venue, status, poster_url')
      .eq('company_id', company.id)
      .eq('is_published', true)
      .order('performance_start', { ascending: false })
      .limit(6),
    // 극단 관리자 프로필
    admin
      .from('users')
      .select('name, profile_image_url, bio, instagram_url, website_url')
      .eq('company_id', company.id)
      .eq('role', 'company_admin')
      .maybeSingle(),
    // 해당 극단에서 현재 모집 중인 오디션 목록 (최근 3개)
    supabase
      .from('auditions')
      .select('id, title, type, deadline, status')
      .eq('company_id', company.id)
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(3),
  ])

  // 현재 로그인 유저가 이 극단의 관리자인지 확인
  let isCompanyAdmin = false
  if (user) {
    const { data: profile } = await supabase
      .from('users')
      .select('company_id, role')
      .eq('id', user.id)
      .single()
    isCompanyAdmin = profile?.company_id === company.id
  }


  const TYPE_LABEL: Record<string, { label: string; color: string }> = {
    cast:  { label: t('typeCast'),  color: colors.blue },
    staff: { label: t('typeStaff'), color: colors.staff },
    both:  { label: t('typeBoth'),  color: colors.green },
  }

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>

      {/* Apple 히어로 헤더 */}
      <section style={{ backgroundColor: '#000' }} className="px-4 pt-12 pb-10">
        <div className="max-w-4xl mx-auto">
          <Link href="/companies" className="text-sm hover:opacity-70 transition mb-6 inline-flex items-center gap-1"
            style={{ color: '#2997ff' }}>{t('backToList')}</Link>
          <div className="flex items-center gap-4 mt-2">
            {company.logo_url ? (
              <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 border"
                style={{ borderColor: '#333' }}>
                <Image src={company.logo_url} alt={company.name} width={64} height={64} className="object-cover w-full h-full" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
                style={{ backgroundColor: '#1d1d1f' }}>🎭</div>
            )}
            <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 42px)', fontWeight: 600, color: '#f5f5f7', letterSpacing: '-0.022em', lineHeight: 1.1 }}>
              {company.name}
            </h1>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-10">

        {/* 극단 기본 정보 */}
        <div className="flex flex-col md:flex-row gap-6 mb-10">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold" style={{ color: colors.black }}>
                {company.name}
              </h1>
              {isCompanyAdmin && (
                <Link href="/dashboard/company/settings"
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition hover:opacity-70 flex-shrink-0"
                  style={{ color: colors.greenText, borderColor: colors.greenText }}>
                  {t('editInfo')}
                </Link>
              )}
            </div>
            {company.founded_year && (
              <p className="text-sm mb-3" style={{ color: colors.blackLight }}>
                {t('foundedYear', { year: company.founded_year })}
              </p>
            )}
            {company.description && (
              <p className="text-sm leading-relaxed" style={{ color: colors.blackLight }}>
                {company.description}
              </p>
            )}
          </div>

          {/* 연락처 카드 + 신청 버튼 */}
          <div className="md:w-64 flex flex-col gap-3">
            <div className="rounded-xl border-2 p-5"
              style={{ borderColor: colors.border }}>
              <h3 className="font-bold text-sm mb-3" style={{ color: colors.black }}>{t('contactHeading')}</h3>
              <div className="space-y-2">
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
                    style={{ color: colors.blueText }}>
                    {t('visitWebsite')}
                  </a>
                )}
                {company.instagram_url && (
                  <a href={company.instagram_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs hover:opacity-70 transition"
                    style={{ color: colors.blackLight }}>
                    {t('instagram')}
                  </a>
                )}
                {company.facebook_url && (
                  <a href={company.facebook_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs hover:opacity-70 transition"
                    style={{ color: colors.blueText }}>
                    {t('facebook')}
                  </a>
                )}
              </div>
            </div>
            <ApplyButton companyId={company.id} companyName={company.name} />
          </div>
        </div>

        {/* 구분선 */}
        <div className="h-px mb-10" style={{ backgroundColor: colors.border }}></div>

        {/* 극단 관리자 */}
        {adminProfile && (
          <section className="mb-10">
            <h2 className="text-xl font-bold mb-4" style={{ color: colors.black }}>{t('managerHeading')}</h2>
            <div className="flex items-center gap-4 p-5 rounded-2xl border-2"
              style={{ borderColor: colors.border }}>
              {/* 프로필 사진 */}
              <div className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center text-2xl text-white"
                style={{ backgroundColor: colors.green }}>
                {adminProfile.profile_image_url ? (
                  <Image
                    src={adminProfile.profile_image_url}
                    alt={adminProfile.name ?? ''}
                    width={64} height={64}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  (adminProfile.name ?? '?').charAt(0)
                )}
              </div>
              {/* 정보 */}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-base" style={{ color: colors.black }}>
                  {adminProfile.name}
                </p>
                {adminProfile.bio && (
                  <p className="text-sm mt-0.5 line-clamp-2" style={{ color: colors.blackLight }}>
                    {adminProfile.bio}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-1">
                  {adminProfile.instagram_url && (
                    <a href={adminProfile.instagram_url} target="_blank" rel="noopener noreferrer"
                      className="text-xs hover:opacity-70 transition"
                      style={{ color: colors.blackLight }}>
                      {t('instagram')}
                    </a>
                  )}
                  {adminProfile.website_url && (
                    <a href={adminProfile.website_url} target="_blank" rel="noopener noreferrer"
                      className="text-xs hover:opacity-70 transition"
                      style={{ color: colors.blueText }}>
                      {t('website')}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 공연 목록 */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold" style={{ color: colors.black }}>{t('productionsHeading')}</h2>
            <Link href="/productions"
              className="text-sm hover:underline" style={{ color: colors.greenText }}>
              {t('viewAll')}
            </Link>
          </div>

          {productions && productions.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {productions.map((production) => {
                // DB의 status는 자동 갱신되지 않아 종료된 공연이 '공연중'으로 남는다
                const badge = getStatusBadge(
                  computeProductionStatus(production.performance_start, production.performance_end, production.status)
                )
                return (
                  <Link key={production.id} href={`/productions/${production.slug}`}
                    className="rounded-xl border-2 overflow-hidden hover:shadow-md transition"
                    style={{ borderColor: colors.border }}>
                    <div className="relative h-40 overflow-hidden"
                      style={{ backgroundColor: colors.green + '22' }}>
                      {production.poster_url ? (
                        <Image
                          src={production.poster_url} alt={production.title} fill
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">🎬</div>
                      )}
                    </div>
                    <div className="p-3">
                      <div className="flex items-center gap-1 mb-1">
                        <span className="text-xs px-1.5 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: badge.color }}>
                          {badge.short}
                        </span>
                      </div>
                      <div className="font-bold text-sm" style={{ color: colors.black }}>
                        {production.title}
                      </div>
                      {production.venue && (
                        <div className="text-xs mt-1" style={{ color: colors.blackLight }}>
                          📍 {production.venue}
                        </div>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-10 rounded-xl border-2"
              style={{ borderColor: colors.border }}>
              <p className="text-sm" style={{ color: colors.blackLight }}>
                {t('noProductions')}
              </p>
            </div>
          )}
        </section>

        {/* 오디션 목록 */}
        {auditions && auditions.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold" style={{ color: colors.black }}>{t('auditionsHeading')}</h2>
              <Link href="/auditions"
                className="text-sm hover:underline" style={{ color: colors.greenText }}>
                {t('viewAll')}
              </Link>
            </div>
            <div className="flex flex-col gap-3">
              {auditions.map((audition) => (
                <Link key={audition.id} href={`/auditions/${audition.id}`}
                  className="flex items-center justify-between px-5 py-4 rounded-xl border-2 hover:shadow-md transition"
                  style={{ borderColor: colors.border }}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: colors.gold + '33' }}>
                      🎤
                    </div>
                    <div>
                      <div className="font-bold text-sm mb-1" style={{ color: colors.black }}>
                        {audition.title}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {audition.type && (() => {
                          const t = TYPE_LABEL[audition.type] ?? { label: audition.type, color: colors.blackLight }
                          return (
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium text-white"
                              style={{ backgroundColor: t.color }}>
                              {t.label}
                            </span>
                          )
                        })()}
                        {audition.deadline && (
                          <span className="text-xs" style={{ color: colors.blackLight }}>
                            {t('deadlinePrefix')}: {formatDate(audition.deadline, locale)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full font-medium"
                    style={{ backgroundColor: colors.green + '22', color: colors.greenText }}>
                    {t('statusOpen')}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  )
}
