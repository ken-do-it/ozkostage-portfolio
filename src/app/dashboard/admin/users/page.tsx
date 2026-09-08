/**
 * [관리자 - 유저 목록 페이지] - /dashboard/admin/users
 *
 * super_admin이 플랫폼의 모든 사용자를 관리하는 페이지입니다.
 * - 전체 유저 목록을 테이블로 표시 (이름, 이메일, 역할, 가입일)
 * - 역할 뱃지로 각 유저의 권한 수준을 색상으로 구분
 * - 등급변경 버튼으로 개별 유저의 역할 변경 가능
 * - 단, 운영자 계정(lqizhen@naver.com)은 변경 불가 (보호 처리)
 */
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { colors } from '@/lib/colors'
import { getTranslations, getLocale } from 'next-intl/server'
import { fetchUserContacts } from '@/lib/userContacts'
import { formatDate } from '@/lib/date'

export default async function AdminUsersPage() {
  const t = await getTranslations('dashboard')
  const locale = await getLocale()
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

  // 전체 유저 목록 조회 (최신 가입순)
  const { data: users } = await supabase
    .from('users')
    .select('id, name, role, created_at')
    .order('created_at', { ascending: false })

  // 연락처는 users에서 직접 읽을 수 없다 (user_contacts 뷰가 권한을 판단한다)
  const contacts = await fetchUserContacts(supabase, (users ?? []).map((u) => u.id))

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'super_admin': return { label: t('adminRoleAdminLabel'), color: colors.red }
      case 'company_admin': return { label: t('adminRoleManagerLabel'), color: colors.blue }
      case 'artist': return { label: t('adminRoleArtistLabel'), color: colors.green }
      default: return { label: t('adminRoleUserLabel'), color: colors.blackLight }
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2" style={{ color: colors.black }}>
        👥 {t('adminUserTitle')}
      </h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
        {t('adminUserSubtitle')}
      </p>

      <div className="rounded-xl border-2 overflow-x-auto"
        style={{ borderColor: colors.border }}>

        <div className="min-w-[900px]">

        {/* 테이블 헤더 */}
        <div className="grid grid-cols-[minmax(120px,0.9fr)_minmax(240px,1.6fr)_minmax(110px,0.75fr)_minmax(110px,0.8fr)_minmax(100px,0.7fr)] px-6 py-3 text-xs font-semibold"
          style={{ backgroundColor: colors.borderA44, color: colors.blackLight }}>
          <div>{t('adminUserColName')}</div>
          <div>{t('adminUserColEmail')}</div>
          <div>{t('adminUserColRole')}</div>
          <div>{t('adminUserColJoined')}</div>
          <div>{t('adminUserColManage')}</div>
        </div>

        {/* 유저 목록 */}
        {users?.map((u) => {
          const roleInfo = getRoleLabel(u.role)
          return (
            <div key={u.id}
              className="grid grid-cols-[minmax(120px,0.9fr)_minmax(240px,1.6fr)_minmax(110px,0.75fr)_minmax(110px,0.8fr)_minmax(100px,0.7fr)] px-6 py-4 border-t items-center"
              style={{ borderColor: colors.border }}>
              <div className="min-w-0 truncate pr-4 font-medium text-sm" title={u.name ?? undefined} style={{ color: colors.black }}>
                {u.name}
              </div>
              <div className="min-w-0 truncate pr-6 text-sm" title={contacts.get(u.id)?.email ?? undefined} style={{ color: colors.blackLight }}>
                {contacts.get(u.id)?.email}
              </div>
              <div>
                <span className="text-xs px-2 py-1 rounded-full text-white"
                  style={{ backgroundColor: roleInfo.color }}>
                  {roleInfo.label}
                </span>
              </div>
              <div className="text-xs" style={{ color: colors.blackLight }}>
                {formatDate(u.created_at, locale)}
              </div>
              <div>
                {/* 운영자 본인 계정은 역할 변경 대상에서 제외 */}
                {u.role !== 'super_admin' && (
                  <a href={`/dashboard/admin/users/${u.id}`}
                    className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70"
                    style={{ color: colors.blue, borderColor: colors.blue }}>
                    {t('adminUserChangeRole')}
                  </a>
                )}
              </div>
            </div>
          )
        })}

        {(!users || users.length === 0) && (
          <div className="px-6 py-12 text-center" style={{ color: colors.blackLight }}>
            {t('adminUserEmpty')}
          </div>
        )}
        </div>
      </div>
    </div>
  )
}
