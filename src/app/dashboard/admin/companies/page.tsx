/**
 * [관리자 - 극단 목록 페이지] - /dashboard/admin/companies
 *
 * super_admin이 플랫폼에 등록된 모든 극단을 관리하는 페이지입니다.
 * - 전체 극단 목록을 테이블로 표시 (활성/비활성 상태 포함)
 * - 수정 버튼으로 각 극단의 상세 수정 페이지로 이동
 * - 새 극단 등록 버튼으로 /dashboard/admin/companies/new로 이동
 */
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { getTranslations } from 'next-intl/server'

export default async function AdminCompaniesPage() {
  const t = await getTranslations('dashboard')
  const tCommon = await getTranslations('common')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // super_admin만 접근 가능
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'super_admin') redirect('/dashboard')

  // 전체 극단 목록 조회 (최신 등록순)
  const { data: companies } = await supabase
    .from('companies')
    .select('id, name, slug, description, is_active, created_at')
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: colors.black }}>
          🏛️ {t('adminCompTitle')}
        </h1>
        <Link href="/dashboard/admin/companies/new"
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.green }}>
          {t('adminCompAdd')}
        </Link>
      </div>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('adminCompSubtitle')}
      </p>

      <div className="rounded-xl border-2 overflow-hidden"
        style={{ borderColor: colors.border }}>

        {/* 테이블 헤더 */}
        <div className="grid grid-cols-4 px-6 py-3 text-xs font-semibold"
          style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
          <div>{t('adminCompColName')}</div>
          <div>{t('adminCompColSlug')}</div>
          <div>{t('adminCompColStatus')}</div>
          <div>{t('adminCompColManage')}</div>
        </div>

        {/* 극단 목록 */}
        {companies?.map((company) => (
          <div key={company.id}
            className="grid grid-cols-4 px-6 py-4 border-t items-center"
            style={{ borderColor: colors.border }}>
            <div className="font-medium text-sm" style={{ color: colors.black }}>
              {company.name}
            </div>
            <div className="text-sm" style={{ color: colors.blackLight }}>
              {company.slug}
            </div>
            <div>
              <span className="text-xs px-2 py-1 rounded-full text-white"
                style={{ backgroundColor: company.is_active ? colors.green : colors.blackLight }}>
                {company.is_active ? t('adminActive') : t('adminInactive')}
              </span>
            </div>
            <div className="flex gap-2">
              <Link href={`/dashboard/admin/companies/${company.id}`}
                className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                style={{ color: colors.blue, borderColor: colors.blue }}>
                {tCommon('edit')}
              </Link>
            </div>
          </div>
        ))}

        {(!companies || companies.length === 0) && (
          <div className="px-6 py-12 text-center" style={{ color: colors.blackLight }}>
            {t('adminCompEmpty')}{' '}
            <Link href="/dashboard/admin/companies/new"
              className="font-bold hover:underline"
              style={{ color: colors.green }}>
              {t('adminCompEmptyLink')}
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}