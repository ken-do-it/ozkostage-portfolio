/**
 * [극단 관리 - 공연 목록 페이지] - /dashboard/company/productions
 *
 * company_admin 또는 super_admin이 자신의 극단 공연을 관리하는 페이지입니다.
 * - 소속 극단(company_id)의 공연만 표시
 * - 공연명, 장르, 상태(예정/공연중/종료), 공연 기간, 공개 여부 표시
 * - 수정 버튼으로 각 공연 수정 페이지로 이동
 * - 새 공연 등록 버튼으로 /dashboard/company/productions/new로 이동
 */
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { getTranslations, getLocale } from 'next-intl/server'
import { formatDate } from '@/lib/date'

export default async function CompanyProductionsPage() {
  const t = await getTranslations('dashboard')
  const locale = await getLocale()
  const tCommon = await getTranslations('common')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // company_admin 또는 super_admin만 접근 가능
  const { data: profile } = await supabase
    .from('users')
    .select('role, company_id')
    .eq('id', user.id)
    .single()

  if (!profile || (profile.role !== 'company_admin' && profile.role !== 'super_admin')) {
    redirect('/dashboard')
  }
  if (!profile.company_id) {
    redirect(profile.role === 'super_admin' ? '/dashboard/admin/productions' : '/dashboard')
  }

  // 소속 극단의 공연 목록 + 티켓 클릭 수 조회 (최신 등록순)
  const { data: productions } = await supabase
    .from('productions')
    .select('id, title, slug, genre, status, performance_start, performance_end, venue, is_published, created_at, link_clicks(count)')
    .eq('company_id', profile.company_id)
    .order('created_at', { ascending: false })

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'upcoming': return { label: t('prodStatusUpcoming'), color: colors.blue }
      case 'ongoing': return { label: t('prodStatusOngoing'), color: colors.green }
      case 'completed': return { label: t('prodStatusCompleted'), color: colors.blackLight }
      default: return { label: status ?? '-', color: colors.blackLight }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          🎬 {t('productionMgmt')}
        </h1>
        <Link href="/dashboard/company/productions/new"
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          {t('prodListAdd')}
        </Link>
      </div>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('prodListSubtitle')}
      </p>

      {/* 데스크탑 테이블 */}
      <div className="hidden md:block rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="grid grid-cols-6 px-6 py-3 text-xs font-semibold"
          style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
          <div>{t('prodListColName')}</div>
          <div>{t('prodListColGenre')}</div>
          <div>{t('prodListColStatus')}</div>
          <div>{t('prodListColPeriod')}</div>
          <div>🎟️ 티켓 클릭</div>
          <div>{t('prodListColManage')}</div>
        </div>

        {productions?.map((p) => {
          const badge = getStatusBadge(p.status)
          const clickCount = (p.link_clicks as { count: number }[] | null)?.[0]?.count ?? 0
          return (
            <div key={p.id} className="grid grid-cols-6 px-6 py-4 border-t items-center"
              style={{ borderColor: colors.border }}>
              <div>
                <div className="font-medium text-sm" style={{ color: colors.black }}>{p.title}</div>
                {!p.is_published && (
                  <span className="text-xs" style={{ color: colors.blackLight }}>{t('prodPrivate')}</span>
                )}
              </div>
              <div className="text-sm" style={{ color: colors.blackLight }}>{p.genre || '-'}</div>
              <div>
                <span className="text-xs px-2 py-1 rounded-full text-white"
                  style={{ backgroundColor: badge.color }}>
                  {badge.label}
                </span>
              </div>
              <div className="text-xs" style={{ color: colors.blackLight }}>
                {p.performance_start ? `${formatDate(p.performance_start, locale)} ~` : '-'}
              </div>
              <div className="text-sm font-semibold" style={{ color: clickCount > 0 ? colors.blue : colors.blackLight }}>
                {clickCount > 0 ? `${clickCount}회` : '-'}
              </div>
              <div>
                <Link href={`/dashboard/company/productions/${p.id}`}
                  className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                  style={{ color: colors.blue, borderColor: colors.blue }}>
                  {tCommon('edit')}
                </Link>
              </div>
            </div>
          )
        })}

        {(!productions || productions.length === 0) && (
          <div className="px-6 py-12 text-center" style={{ color: colors.blackLight }}>
            {t('prodListEmpty')}{' '}
            <Link href="/dashboard/company/productions/new"
              className="font-bold hover:underline" style={{ color: colors.green }}>
              {t('prodListEmptyLink')}
            </Link>
          </div>
        )}
      </div>

      {/* 모바일 카드 목록 */}
      <div className="md:hidden space-y-3">
        {productions?.map((p) => {
          const badge = getStatusBadge(p.status)
          const clickCount = (p.link_clicks as { count: number }[] | null)?.[0]?.count ?? 0
          return (
            <div key={p.id} className="rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-semibold text-sm" style={{ color: colors.black }}>{p.title}</div>
                  {!p.is_published && (
                    <span className="text-xs" style={{ color: colors.blackLight }}>{t('prodPrivate')}</span>
                  )}
                </div>
                <span className="text-xs px-2 py-1 rounded-full text-white shrink-0"
                  style={{ backgroundColor: badge.color }}>
                  {badge.label}
                </span>
              </div>
              <div className="text-xs mb-3" style={{ color: colors.blackLight }}>
                {p.genre || '-'} · {p.performance_start ? `${formatDate(p.performance_start, locale)} ~` : '-'}
              </div>
              <div className="flex items-center justify-between">
                <div className="text-xs" style={{ color: colors.blackLight }}>
                  🎟️{' '}
                  <span className="font-semibold" style={{ color: clickCount > 0 ? colors.blue : colors.blackLight }}>
                    {clickCount > 0 ? `${clickCount}회` : '-'}
                  </span>
                </div>
                <Link href={`/dashboard/company/productions/${p.id}`}
                  className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                  style={{ color: colors.blue, borderColor: colors.blue }}>
                  {tCommon('edit')}
                </Link>
              </div>
            </div>
          )
        })}

        {(!productions || productions.length === 0) && (
          <div className="py-12 text-center" style={{ color: colors.blackLight }}>
            {t('prodListEmpty')}
          </div>
        )}
      </div>
    </div>
  )
}
