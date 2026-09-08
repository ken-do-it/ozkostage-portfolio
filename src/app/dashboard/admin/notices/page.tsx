/**
 * [관리자 - 공지 목록 페이지] - /dashboard/admin/notices
 *
 * super_admin이 플랫폼에 등록된 모든 극단의 공지/소식을 관리하는 페이지입니다.
 */
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatDate } from '@/lib/date'

export default async function AdminNoticesPage() {
  const supabase = await createClient()
  const locale = await getLocale()
  const t = await getTranslations('dashboard')
  const tCommon = await getTranslations('common')
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'super_admin') redirect('/dashboard')

  const { data: notices } = await supabase
    .from('notices')
    .select('id, title, is_pinned, view_count, created_at, companies(name)')
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          📢 {t('adminNoticeTitle')}
        </h1>
      </div>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('adminNoticeSubtitle')}
      </p>

      {/* 데스크탑 테이블 */}
      <div className="hidden md:block rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="grid grid-cols-5 px-6 py-3 text-xs font-semibold"
          style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
          <div className="col-span-2">{t('adminNoticeColTitle')}</div>
          <div>{t('adminColCompany')}</div>
          <div>{t('adminNoticeColPinned')}</div>
          <div className="text-right">{t('adminNoticeColViews')}</div>
        </div>

        {notices?.map((n) => {
          const company = n.companies as unknown as { name: string } | null
          return (
            <div key={n.id}
              className="grid grid-cols-5 px-6 py-4 border-t items-center"
              style={{ borderColor: colors.border }}>
              <div className="col-span-2">
                <div className="font-medium text-sm" style={{ color: colors.black }}>
                  {n.is_pinned && <span className="mr-1">📌</span>}
                  {n.title}
                </div>
                <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                  {formatDate(n.created_at, locale)}
                </div>
              </div>
              <div className="text-sm" style={{ color: colors.blackLight }}>
                {company?.name ?? '-'}
              </div>
              <div>
                {n.is_pinned ? (
                  <span className="text-xs px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: colors.gold }}>
                    {t('adminNoticePinned')}
                  </span>
                ) : (
                  <span className="text-xs" style={{ color: colors.blackLight }}>-</span>
                )}
              </div>
              {/* 조회수 자릿수가 달라도 버튼 끝선이 맞도록 오른쪽 정렬 */}
              <div className="flex items-center justify-end gap-3">
                <span className="text-sm" style={{ color: colors.blackLight }}>{n.view_count}</span>
                <Link href={`/dashboard/company/notices/${n.id}`}
                  className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70 whitespace-nowrap"
                  style={{ color: colors.blue, borderColor: colors.blue }}>
                  {tCommon('edit')}
                </Link>
              </div>
            </div>
          )
        })}

        {(!notices || notices.length === 0) && (
          <div className="px-6 py-12 text-center" style={{ color: colors.blackLight }}>
            {t('adminNoticeEmpty')}
          </div>
        )}
      </div>

      {/* 모바일 카드 목록 */}
      <div className="md:hidden space-y-3">
        {notices?.map((n) => {
          const company = n.companies as unknown as { name: string } | null
          return (
            <div key={n.id} className="rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-semibold text-sm" style={{ color: colors.black }}>
                    {n.is_pinned && <span className="mr-1">📌</span>}
                    {n.title}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                    {company?.name ?? '-'} · {formatDate(n.created_at, locale)}
                  </div>
                </div>
                {n.is_pinned && (
                  <span className="text-xs px-2 py-0.5 rounded-full text-white shrink-0"
                    style={{ backgroundColor: colors.gold }}>
                    {t('adminNoticePinned')}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs" style={{ color: colors.blackLight }}>{t('adminNoticeViewCount', { count: n.view_count ?? 0 })}</span>
                <Link href={`/dashboard/company/notices/${n.id}`}
                  className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70 whitespace-nowrap"
                  style={{ color: colors.blue, borderColor: colors.blue }}>
                  {tCommon('edit')}
                </Link>
              </div>
            </div>
          )
        })}

        {(!notices || notices.length === 0) && (
          <div className="py-12 text-center" style={{ color: colors.blackLight }}>
            {t('adminNoticeEmpty')}
          </div>
        )}
      </div>
    </div>
  )
}
