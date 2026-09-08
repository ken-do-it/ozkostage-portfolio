/**
 * [관리자 - 공연 목록 페이지] - /dashboard/admin/productions
 *
 * super_admin이 플랫폼에 등록된 모든 공연을 관리하는 페이지입니다.
 * - 전체 공연 목록 (극단명, 상태, 공개 여부 포함)
 * - 새 공연 등록 버튼 → /dashboard/admin/productions/new
 */
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { getTranslations } from 'next-intl/server'

export default async function AdminProductionsPage() {
  const supabase = await createClient()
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

  const { data: productions } = await supabase
    .from('productions')
    .select('id, title, slug, status, is_published, performance_start, performance_end, companies(name), link_clicks(count)')
    .order('created_at', { ascending: false })

  const statusLabel = (s: string | null) => {
    if (!s) return { label: '-', color: colors.blackLight }
    if (s === 'upcoming') return { label: t('prodStatusUpcoming'), color: colors.blue }
    if (s === 'ongoing') return { label: t('adminProdStatusOngoing'), color: colors.green }
    return { label: t('prodStatusCompleted'), color: colors.blackLight }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          🎬 {t('adminProdTitle')}
        </h1>
        <Link href="/dashboard/admin/productions/new"
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          {t('adminProdAdd')}
        </Link>
      </div>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('adminProdSubtitle')}
      </p>

      {/* 데스크탑 테이블 */}
      <div className="hidden md:block rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="grid grid-cols-6 px-6 py-3 text-xs font-semibold"
          style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
          <div className="col-span-2">{t('adminProdColName')}</div>
          <div>{t('adminColCompany')}</div>
          <div>{t('adminProdColStatus')}</div>
          <div>{t('adminProdColClicks')}</div>
          <div>{t('adminProdColManage')}</div>
        </div>

        {productions?.map((prod) => {
          const st = statusLabel(prod.status)
          const company = prod.companies as unknown as { name: string } | null
          const clickCount = (prod.link_clicks as { count: number }[] | null)?.[0]?.count ?? 0
          return (
            <div key={prod.id}
              className="grid grid-cols-6 px-6 py-4 border-t items-center"
              style={{ borderColor: colors.border }}>
              <div className="col-span-2">
                <div className="font-medium text-sm" style={{ color: colors.black }}>{prod.title}</div>
                <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>{prod.slug}</div>
              </div>
              <div className="text-sm" style={{ color: colors.blackLight }}>
                {company?.name ?? '-'}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-1 rounded-full text-white"
                  style={{ backgroundColor: st.color }}>
                  {st.label}
                </span>
                {!prod.is_published && (
                  <span className="text-xs px-2 py-1 rounded-full border"
                    style={{ color: colors.blackLight, borderColor: colors.border }}>
                    {t('adminUnpublished')}
                  </span>
                )}
              </div>
              <div className="text-sm font-semibold" style={{ color: clickCount > 0 ? colors.blue : colors.blackLight }}>
                {clickCount > 0 ? t('adminProdClickUnit', { count: clickCount }) : '-'}
              </div>
              <div>
                <Link href={`/dashboard/company/productions/${prod.id}`}
                  className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70 whitespace-nowrap"
                  style={{ color: colors.blue, borderColor: colors.blue }}>
                  {tCommon('edit')}
                </Link>
              </div>
            </div>
          )
        })}

        {(!productions || productions.length === 0) && (
          <div className="px-6 py-12 text-center" style={{ color: colors.blackLight }}>
            {t('adminProdEmpty')}{' '}
            <Link href="/dashboard/admin/productions/new"
              className="font-bold hover:underline"
              style={{ color: colors.green }}>
              {t('adminProdEmptyLink')}
            </Link>
          </div>
        )}
      </div>

      {/* 모바일 카드 목록 */}
      <div className="md:hidden space-y-3">
        {productions?.map((prod) => {
          const st = statusLabel(prod.status)
          const company = prod.companies as unknown as { name: string } | null
          const clickCount = (prod.link_clicks as { count: number }[] | null)?.[0]?.count ?? 0
          return (
            <div key={prod.id} className="rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-semibold text-sm" style={{ color: colors.black }}>{prod.title}</div>
                  <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>{prod.slug}</div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full text-white shrink-0"
                  style={{ backgroundColor: st.color }}>
                  {st.label}
                </span>
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="text-xs" style={{ color: colors.blackLight }}>
                  {company?.name ?? '-'} · 🎟️{' '}
                  <span className="font-semibold" style={{ color: clickCount > 0 ? colors.blue : colors.blackLight }}>
                    {clickCount > 0 ? t('adminProdClickUnit', { count: clickCount }) : '-'}
                  </span>
                </div>
                <Link href={`/dashboard/company/productions/${prod.id}`}
                  className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70 whitespace-nowrap"
                  style={{ color: colors.blue, borderColor: colors.blue }}>
                  {tCommon('edit')}
                </Link>
              </div>
            </div>
          )
        })}

        {(!productions || productions.length === 0) && (
          <div className="py-12 text-center" style={{ color: colors.blackLight }}>
            {t('adminProdEmpty')}
          </div>
        )}
      </div>
    </div>
  )
}
