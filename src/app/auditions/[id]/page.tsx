import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import type { Metadata } from 'next'
import AuditionApplySection from './AuditionApplySection'
import CommentSection from './CommentSection'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatDate } from '@/lib/date'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const t = await getTranslations('auditions')
  const { data } = await supabase
    .from('auditions')
    .select('title, description, companies(name)')
    .eq('id', id)
    .eq('is_published', true)
    .maybeSingle()

  if (!data) return { title: t('detailMetaTitle') }
  const company = data.companies as unknown as { name: string } | null
  const title = `${data.title}${company ? ` — ${company.name}` : ''} | OzKoStage`
  const description = (data.description as string | null)?.slice(0, 160) ?? t('detailMetaDescription')
  return {
    title,
    description,
    alternates: { canonical: `/auditions/${id}` },
    openGraph: {
      title,
      description,
      type: 'website',
    },
  }
}

interface Audition {
  id: string
  title: string
  type: string
  status: string
  description: string
  requirements: string | null
  deadline: string | null
  audition_date: string | null
  location: string | null
  location_detail: string | null
  contact_info: string | null
  pay_info: string | null
  age_min: number | null
  age_max: number | null
  schedule_note: string | null
  companies: {
    id: string
    name: string
    slug: string
    contact_email: string | null
  } | null
}

type AuditionT = Awaited<ReturnType<typeof getTranslations<'auditions'>>>

const getTypeLabel = (type: string, t: AuditionT) => {
  switch (type) {
    case 'cast': return { label: t('typeCastFull'), color: colors.blue }
    case 'staff': return { label: t('typeStaffFull'), color: colors.staff }
    case 'both': return { label: t('typeBothFull'), color: colors.green }
    case 'extra': return { label: t('typeExtraFull'), color: colors.gold }
    default: return { label: type, color: colors.blackLight }
  }
}

export default async function AuditionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const locale = await getLocale()
  const t = await getTranslations('auditions')
  const { data: auditionData } = await supabase
    .from('auditions')
    .select(`
      id, title, type, status, description, requirements,
      deadline, audition_date, location, location_detail, contact_info,
      pay_info, age_min, age_max, schedule_note, is_published,
      companies ( id, name, slug, contact_email )
    `)
    .eq('id', id)
    .eq('is_published', true)
    .single()

  if (!auditionData) notFound()

  const audition = auditionData as unknown as Audition
  const typeBadge = getTypeLabel(audition.type, t)
  const isOpen = audition.status === 'open'
  const isDeadlinePassed = audition.deadline
    ? new Date(audition.deadline) < new Date()
    : false

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>

      {/* Apple 히어로 헤더 */}
      <section style={{ backgroundColor: '#000' }} className="px-4 pt-12 pb-10">
        <div className="max-w-5xl mx-auto">
          <Link href="/auditions" className="text-sm hover:opacity-70 transition mb-4 inline-flex items-center gap-1"
            style={{ color: '#2997ff' }}>{t('backToListShort')}</Link>
          {audition.companies && (
            <Link href={`/companies/${audition.companies.slug}`}
              className="block text-sm hover:opacity-70 transition mb-2 mt-2"
              style={{ color: '#a1a1a6' }}>
              {audition.companies.name}
            </Link>
          )}
          <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 42px)', fontWeight: 600, color: '#f5f5f7', letterSpacing: '-0.022em', lineHeight: 1.1 }}>
            {audition.title}
          </h1>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* 왼쪽 - 메인 내용 */}
          <div className="flex-1">

            {/* 배지들 */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="text-xs px-3 py-1 rounded-full text-white"
                style={{ backgroundColor: typeBadge.color }}>
                {typeBadge.label}
              </span>
              <span className="text-xs px-3 py-1 rounded-full text-white"
                style={{ backgroundColor: isOpen ? colors.green : colors.blackLight }}>
                {isOpen ? t('statusOpen') : t('statusClosed')}
              </span>
              {audition.location && (
                <span className="text-xs px-3 py-1 rounded-full"
                  style={{ backgroundColor: colors.border, color: colors.blackLight }}>
                  📍 {audition.location}{audition.location_detail ? ` · ${audition.location_detail}` : ''}
                </span>
              )}
              {(audition.age_min || audition.age_max) && (
                <span className="text-xs px-3 py-1 rounded-full"
                  style={{ backgroundColor: colors.border, color: colors.blackLight }}>
                  👤 {t('ageRange', { min: audition.age_min ?? '?', max: audition.age_max ?? '?' })}
                </span>
              )}
              {audition.pay_info && (
                <span className="text-xs px-3 py-1 rounded-full"
                  style={{ backgroundColor: colors.green + '22', color: colors.green }}>
                  💰 {audition.pay_info}
                </span>
              )}
            </div>

            {/* 날짜/기간 정보 테이블 */}
            <div className="rounded-xl border-2 overflow-hidden mb-6"
              style={{ borderColor: colors.border }}>
              {audition.deadline && (
                <div className="flex border-b" style={{ borderColor: colors.border }}>
                  <div className="w-32 px-4 py-3 text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
                    {t('deadlineRow')}
                  </div>
                  <div className="px-4 py-3 text-sm"
                    style={{ color: isDeadlinePassed ? colors.red : colors.black }}>
                    {formatDate(audition.deadline, locale)}
                    {isDeadlinePassed && t('deadlinePassedSuffix')}
                  </div>
                </div>
              )}
              {audition.audition_date && (
                <div className="flex border-b" style={{ borderColor: colors.border }}>
                  <div className="w-32 px-4 py-3 text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
                    {t('auditionDateRow')}
                  </div>
                  <div className="px-4 py-3 text-sm" style={{ color: colors.black }}>
                    {formatDate(audition.audition_date, locale)}
                  </div>
                </div>
              )}
              {audition.schedule_note && (
                <div className="flex border-b" style={{ borderColor: colors.border }}>
                  <div className="w-32 px-4 py-3 text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
                    {t('scheduleRow')}
                  </div>
                  <div className="px-4 py-3 text-sm whitespace-pre-line" style={{ color: colors.black }}>
                    {audition.schedule_note}
                  </div>
                </div>
              )}
              {audition.contact_info && (
                <div className="flex">
                  <div className="w-32 px-4 py-3 text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
                    {t('contactRow')}
                  </div>
                  <div className="px-4 py-3 text-sm" style={{ color: colors.black }}>
                    {audition.contact_info}
                  </div>
                </div>
              )}
            </div>

            {/* 공고 내용 */}
            <section className="mb-8">
              <h2 className="text-lg font-bold mb-3" style={{ color: colors.black }}>{t('descHeading')}</h2>
              <p className="text-sm leading-relaxed whitespace-pre-line"
                style={{ color: colors.blackLight }}>
                {audition.description}
              </p>
            </section>

            {/* 지원 자격 */}
            {audition.requirements && (
              <section className="mb-8">
                <h2 className="text-lg font-bold mb-3" style={{ color: colors.black }}>{t('requirementsHeading')}</h2>
                <div className="rounded-xl border-2 p-5"
                  style={{ borderColor: colors.border, backgroundColor: colors.gold + '11' }}>
                  <p className="text-sm leading-relaxed whitespace-pre-line"
                    style={{ color: colors.blackLight }}>
                    {audition.requirements}
                  </p>
                </div>
              </section>
            )}

          </div>

          {/* 오른쪽 - 지원 섹션 */}
          <div className="lg:w-80 lg:sticky lg:top-24 lg:self-start">

            {/* 지원 카드 (Client Component) */}
            <AuditionApplySection auditionId={id} isOpen={isOpen} />

            {/* 극단 정보 카드 */}
            {audition.companies && (
              <div className="rounded-xl border-2 p-5 mt-4"
                style={{ borderColor: colors.border }}>
                <h3 className="font-bold text-sm mb-3" style={{ color: colors.black }}>{t('hostCompany')}</h3>
                <p className="font-medium text-sm mb-2" style={{ color: colors.black }}>
                  🏛️ {audition.companies.name}
                </p>
                {audition.companies.contact_email && (
                  <a href={`mailto:${audition.companies.contact_email}`}
                    className="flex items-center gap-1 text-xs hover:opacity-70 transition mb-2"
                    style={{ color: colors.blackLight }}>
                    ✉️ {audition.companies.contact_email}
                  </a>
                )}
                <Link href={`/companies/${audition.companies.slug}`}
                  className="block text-center text-xs px-4 py-2 rounded-lg border transition hover:opacity-70 mt-3"
                  style={{ color: colors.green, borderColor: colors.green }}>
                  {t('viewCompanyPage')}
                </Link>
              </div>
            )}

          </div>
        </div>

        {/* 댓글 섹션 */}
        <div className="mt-10 border-t-2 pt-10" style={{ borderColor: colors.border }}>
          <CommentSection auditionId={id} />
        </div>

      </div>
    </div>
  )
}
