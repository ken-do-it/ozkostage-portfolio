/**
 * [관리자 - 오디션 목록 페이지] - /dashboard/admin/auditions
 *
 * super_admin이 플랫폼에 등록된 모든 오디션 공고를 관리하는 페이지입니다.
 */
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import DeleteAuditionButton from './DeleteAuditionButton'
import { getLocale, getTranslations } from 'next-intl/server'
import { formatDate } from '@/lib/date'

export default async function AdminAuditionsPage() {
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

  const { data: auditions } = await supabase
    .from('auditions')
    .select('id, title, type, status, location, deadline, is_published, created_at, companies(name)')
    .order('created_at', { ascending: false })

  const typeLabel = (type: string) => {
    if (type === 'cast') return t('adminAudTypeCast')
    if (type === 'staff') return t('adminAudTypeStaff')
    if (type === 'both') return t('adminAudTypeBoth')
    return type
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          🎤 {t('adminAudTitle')}
        </h1>
        <Link href="/dashboard/company/auditions/new"
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          {t('adminAudAdd')}
        </Link>
      </div>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('adminAudSubtitle')}
      </p>

      {/* 데스크탑 테이블 */}
      <div className="hidden md:block rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
        <div className="grid grid-cols-6 px-6 py-3 text-xs font-semibold"
          style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
          <div className="col-span-2">{t('adminAudColName')}</div>
          <div>{t('adminColCompany')}</div>
          <div>{t('adminAudColType')}</div>
          <div>{t('adminAudColDeadline')}</div>
          <div className="text-right">{t('adminAudColStatus')}</div>
        </div>

        {auditions?.map((a) => {
          const company = a.companies as unknown as { name: string } | null
          const deadlinePast = a.deadline ? new Date(a.deadline) < new Date() : false
          const isOpen = a.status === 'open' && !deadlinePast
          return (
            <div key={a.id}
              className="grid grid-cols-6 px-6 py-4 border-t items-center"
              style={{ borderColor: colors.border }}>
              <div className="col-span-2">
                <div className="font-medium text-sm" style={{ color: colors.black }}>{a.title}</div>
                {!a.is_published && (
                  <span className="text-xs" style={{ color: colors.blackLight }}>{t('adminUnpublished')}</span>
                )}
              </div>
              <div className="text-sm" style={{ color: colors.blackLight }}>
                {company?.name ?? '-'}
              </div>
              <div className="text-xs" style={{ color: colors.blackLight }}>
                {typeLabel(a.type)}
              </div>
              <div className="text-xs" style={{ color: colors.blackLight }}>
                {a.deadline ? formatDate(a.deadline, locale) : '-'}
              </div>
              {/* 상태 칩 너비가 문구마다 달라 오른쪽으로 정렬해야 버튼 끝선이 행마다 맞는다 */}
              <div className="flex items-center justify-end gap-2">
                <span className="text-xs px-2 py-1 rounded-full text-white whitespace-nowrap"
                  style={{ backgroundColor: isOpen ? colors.green : colors.blackLight }}>
                  {isOpen ? t('audListStatusOpen') : t('audListStatusClosed')}
                </span>
                <Link href={`/dashboard/company/auditions/${a.id}`}
                  className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70 whitespace-nowrap"
                  style={{ color: colors.blue, borderColor: colors.blue }}>
                  {tCommon('edit')}
                </Link>
                <DeleteAuditionButton auditionId={a.id} auditionTitle={a.title} />
              </div>
            </div>
          )
        })}

        {(!auditions || auditions.length === 0) && (
          <div className="px-6 py-12 text-center" style={{ color: colors.blackLight }}>
            {t('adminAudEmpty')}
          </div>
        )}
      </div>

      {/* 모바일 카드 목록 */}
      <div className="md:hidden space-y-3">
        {auditions?.map((a) => {
          const company = a.companies as unknown as { name: string } | null
          const deadlinePast = a.deadline ? new Date(a.deadline) < new Date() : false
          const isOpen = a.status === 'open' && !deadlinePast
          return (
            <div key={a.id} className="rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-semibold text-sm" style={{ color: colors.black }}>{a.title}</div>
                  <div className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                    {company?.name ?? '-'} · {typeLabel(a.type)}
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full text-white shrink-0"
                  style={{ backgroundColor: isOpen ? colors.green : colors.blackLight }}>
                  {isOpen ? t('audListStatusOpen') : t('audListStatusClosed')}
                </span>
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="text-xs" style={{ color: colors.blackLight }}>
                  {t('deadlineLabel')}: {a.deadline ? formatDate(a.deadline, locale) : '-'}
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/dashboard/company/auditions/${a.id}`}
                    className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70 whitespace-nowrap"
                    style={{ color: colors.blue, borderColor: colors.blue }}>
                    {tCommon('edit')}
                  </Link>
                  <DeleteAuditionButton auditionId={a.id} auditionTitle={a.title} />
                </div>
              </div>
            </div>
          )
        })}

        {(!auditions || auditions.length === 0) && (
          <div className="py-12 text-center" style={{ color: colors.blackLight }}>
            {t('adminAudEmpty')}
          </div>
        )}
      </div>
    </div>
  )
}
