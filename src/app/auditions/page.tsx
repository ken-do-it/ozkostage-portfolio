/**
 * [공개 오디션 목록 페이지] - /auditions
 *
 * 공개(is_published=true)된 오디션/모집 공고를 카드 목록으로 표시합니다.
 * - 모집 유형 (배우/스태프), 상태 (모집중/마감), 지역 필터 제공
 * - companies 테이블을 JOIN하여 극단명 함께 표시
 * - Server Component: 서버에서 직접 DB 조회
 */
import { createClient } from '@/lib/supabase/server'
import { logQueryError } from '@/lib/logError'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { getTranslations, getLocale } from 'next-intl/server'
import Pagination from '@/components/Pagination'
import AuditionWriteButton from '@/components/AuditionWriteButton'
import { sydneyDateString, formatDate } from '@/lib/date'

import type { Metadata } from 'next'

// 정적 metadata 는 로케일을 모른다. 영어 사용자에게도 한국어 제목·설명이 나가므로
// generateMetadata 로 바꿔 현재 로케일의 문구를 쓴다.
export async function generateMetadata(): Promise<Metadata> {
  const tm = await getTranslations('auditions')
  return {
    title: tm('metaTitle'),
    description: tm('metaDescription'),
    alternates: { canonical: '/auditions' },
  }
}

export const revalidate = 60

const PAGE_SIZE = 15

type AuditionWithCompany = {
  id: string
  title: string
  type: string
  status: string
  description: string
  deadline: string | null
  audition_date: string | null
  location: string | null
  contact_info: string | null
  created_at: string
  companies: { name: string; slug: string } | null
}

export default async function AuditionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const t = await getTranslations('auditions')
  const locale = await getLocale()
  const tCommon = await getTranslations('common')
  const { page: pageStr } = await searchParams
  const page = Math.max(1, parseInt(pageStr ?? '1', 10))
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const supabase = await createClient()

  // 공개된 오디션 목록 조회 (companies JOIN)
  const { data: auditionsRaw, count, error: auditionsErr } = await supabase
    .from('auditions')
    .select(`
      id, title, type, status, description,
      deadline, audition_date, location, contact_info, created_at,
      companies ( name, slug )
    `, { count: 'exact' })
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .range(from, to)
  logQueryError('auditions.list', auditionsErr)

  const auditions = (auditionsRaw ?? []) as unknown as AuditionWithCompany[]
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)
  const todayTime = Date.parse(`${sydneyDateString()}T00:00:00Z`)

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'cast': return { label: t('typeCast'), color: colors.blue }
      case 'staff': return { label: t('typeStaff'), color: colors.staff }
      case 'both': return { label: t('typeBoth'), color: colors.green }
      default: return { label: type, color: colors.blackLight }
    }
  }

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>

      {/* Apple 히어로 헤더 */}
      <section style={{ backgroundColor: '#000' }} className="px-4 pt-14 pb-12">
        <div className="max-w-5xl mx-auto">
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

      <div className="max-w-5xl mx-auto px-4 py-10">

        {/* 총 건수 + 글쓰기 버튼 */}
        <div className="flex items-center justify-between mb-5">
          {(count ?? 0) > 0 ? (
            <p className="text-sm" style={{ color: colors.blackLight }}>
              {t('resultCount', { count: count ?? 0 })}
            </p>
          ) : <div />}
          <AuditionWriteButton />
        </div>

        {/* 오디션 목록 */}
        {auditions.length > 0 ? (
          <div className="flex flex-col gap-4">
            {auditions.map((a) => {
              const typeBadge = getTypeLabel(a.type)
              const deadlineTime = a.deadline ? Date.parse(`${a.deadline.slice(0, 10)}T00:00:00Z`) : null
              const deadlinePast = deadlineTime !== null && deadlineTime < todayTime
              const isOpen = a.status === 'open' && !deadlinePast
              const daysLeft = deadlineTime !== null
                ? Math.ceil((deadlineTime - todayTime) / (1000 * 60 * 60 * 24))
                : null
              const isDeadlineSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7

              return (
                <Link key={a.id} href={`/auditions/${a.id}`}
                  className="rounded-2xl border-2 p-6 hover:shadow-md transition group"
                  style={{ borderColor: isOpen ? colors.border : colors.borderA88, backgroundColor: colors.background }}>

                  <div className="flex flex-col md:flex-row md:items-start gap-4">

                    {/* 왼쪽 - 아이콘 */}
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                      style={{ backgroundColor: isOpen ? colors.gold + '33' : colors.border }}>
                      🎤
                    </div>

                    {/* 내용 */}
                    <div className="flex-1">
                      {/* 극단명 */}
                      {a.companies && (
                        <p className="text-xs mb-1" style={{ color: colors.green }}>
                          🏛️ {a.companies.name}
                        </p>
                      )}

                      {/* 제목 */}
                      <h2 className="text-lg font-bold mb-2 group-hover:opacity-70 transition"
                        style={{ color: isOpen ? colors.black : colors.blackLight }}>
                        {a.title}
                      </h2>

                      {/* 설명 미리보기 */}
                      {a.description && (
                        <p className="text-sm mb-3 line-clamp-2" style={{ color: colors.blackLight }}>
                          {a.description}
                        </p>
                      )}

                      {/* 정보 태그들 */}
                      <div className="flex flex-wrap gap-2">
                        {/* 유형 배지 */}
                        <span className="text-xs px-2.5 py-1 rounded-full text-white"
                          style={{ backgroundColor: typeBadge.color }}>
                          {typeBadge.label}
                        </span>

                        {/* 지역 */}
                        {a.location && (
                          <span className="text-xs px-2.5 py-1 rounded-full"
                            style={{ backgroundColor: colors.border, color: colors.blackLight }}>
                            📍 {a.location}
                          </span>
                        )}

                        {/* 마감일 */}
                        {a.deadline && (
                          <span className="text-xs px-2.5 py-1 rounded-full"
                            style={{
                              backgroundColor: isDeadlineSoon && isOpen ? colors.red + '22' : colors.border,
                              color: isDeadlineSoon && isOpen ? colors.red : colors.blackLight
                            }}>
                            📅 {t('deadlineLabel')} {formatDate(a.deadline, locale)}
                            {isDeadlineSoon && isOpen && ' ⚡'}
                          </span>
                        )}

                        {/* 오디션 날짜 */}
                        {a.audition_date && (
                          <span className="text-xs px-2.5 py-1 rounded-full"
                            style={{ backgroundColor: colors.blue + '22', color: colors.blue }}>
                            🎭 {t('auditionDateLabel')} {formatDate(a.audition_date, locale)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 오른쪽 - 상태 배지 */}
                    <div className="flex-shrink-0 flex flex-col items-end gap-2">
                      <span className="text-xs px-3 py-1.5 rounded-full font-medium text-white"
                        style={{ backgroundColor: isOpen ? colors.green : colors.blackLight }}>
                        {isOpen ? t('statusOpen') : t('statusClosed')}
                      </span>
                      <span className="text-xs" style={{ color: colors.blackLight }}>
                        {t('viewDetail')}
                      </span>
                    </div>

                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">🎤</div>
            <p className="text-lg font-medium mb-2" style={{ color: colors.black }}>
              {t('noResult')}
            </p>
            <p className="text-sm" style={{ color: colors.blackLight }}>
              {t('noResultHint')}
            </p>
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={totalPages}
          buildHref={(p) => p === 1 ? '/auditions' : `/auditions?page=${p}`}
        />

      </div>
    </div>
  )
}
