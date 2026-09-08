/**
 * [관리자 홈 페이지] - /dashboard/admin
 *
 * super_admin 전용 플랫폼 통계 대시보드입니다.
 * - 전체 유저 수, 극단 수, 공연 수, 오디션 수 표시
 * - 최근 가입한 유저 5명과 최근 등록된 극단 5개를 목록으로 표시
 * - super_admin이 아닌 사용자가 접근하면 /dashboard로 리다이렉트
 */
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { getTranslations } from 'next-intl/server'
import { fetchUserContacts } from '@/lib/userContacts'

export default async function AdminHomePage() {
  const t = await getTranslations('dashboard')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // 역할 확인 - super_admin만 접근 가능
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'super_admin') redirect('/dashboard')

  // Promise.all로 6개의 DB 쿼리를 동시에 실행하여 성능 최적화
  const [
    { count: totalUsers },
    { count: totalCompanies },
    { count: totalProductions },
    { count: totalAuditions },
    { data: recentUsers },
    { data: recentCompanies },
  ] = await Promise.all([
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('companies').select('*', { count: 'exact', head: true }),
    supabase.from('productions').select('*', { count: 'exact', head: true }),
    supabase.from('auditions').select('*', { count: 'exact', head: true }),
    supabase.from('users').select('id, name, role, created_at').order('created_at', { ascending: false }).limit(5),
    supabase.from('companies').select('name, slug, is_active, created_at').order('created_at', { ascending: false }).limit(5),
  ])

  // 연락처는 users에서 직접 읽을 수 없다 (user_contacts 뷰가 권한을 판단한다)
  const contacts = await fetchUserContacts(supabase, (recentUsers ?? []).map((u) => u.id))

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'super_admin': return { label: t('adminRoleAdminLabel'), color: colors.red }
      case 'company_admin': return { label: t('adminRoleManagerLabel'), color: colors.blue }
      case 'artist': return { label: t('adminRoleArtistLabel'), color: colors.green }
      default: return { label: t('adminRoleUserLabel'), color: colors.blackLight }
    }
  }

  const stats = [
    { label: t('adminStatUsers'), value: totalUsers ?? 0, icon: '👥', color: colors.blue, href: '/dashboard/admin/users' },
    { label: t('adminStatCompanies'), value: totalCompanies ?? 0, icon: '🏛️', color: colors.green, href: '/dashboard/admin/companies' },
    { label: t('adminStatProductions'), value: totalProductions ?? 0, icon: '🎬', color: colors.gold, href: '/dashboard/admin/productions' },
    { label: t('adminStatAuditions'), value: totalAuditions ?? 0, icon: '🎤', color: colors.red, href: '/dashboard/admin/auditions' },
  ]

  const quickLinks = [
    { href: '/dashboard/admin/users', icon: '👥', label: t('adminMenuUsers') },
    { href: '/dashboard/admin/companies', icon: '🏛️', label: t('adminMenuCompanies') },
    { href: '/dashboard/admin/productions/new', icon: '🎬', label: t('adminMenuProductionNew') },
    { href: '/dashboard/admin/cities', icon: '📍', label: t('adminMenuCities') },
    { href: '/dashboard/admin/applications', icon: '📝', label: t('adminMenuApplications') },
  ]

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{ color: colors.black }}>
        ⚙️ {t('adminPageTitle')}
      </h1>
      <p className="text-sm mb-6 sm:mb-8" style={{ color: colors.blackLight }}>
        {t('adminPageSubtitle')}
      </p>

      {/* 빠른 메뉴 */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 mb-8">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href}
            className="flex min-h-14 items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:shadow-sm"
            style={{ color: colors.black, borderColor: colors.border }}>
            <span className="flex-shrink-0 text-lg" aria-hidden>{link.icon}</span><span className="min-w-0 leading-tight">{link.label}</span>
          </Link>
        ))}
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-10">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}
            className="rounded-2xl border-2 p-4 sm:p-5 hover:shadow-md transition"
            style={{ borderColor: colors.border }}>
            <div className="text-xl sm:text-2xl mb-2" aria-hidden>{stat.icon}</div>
            <div className="text-xs sm:text-sm mb-1 leading-tight" style={{ color: colors.blackLight }}>{stat.label}</div>
            <div className="text-2xl sm:text-3xl font-bold" style={{ color: stat.color }}>
              {stat.value}
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* 최근 가입 유저 */}
        <div className="rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
          <div className="flex items-center justify-between px-5 py-4 border-b"
            style={{ borderColor: colors.border }}>
            <h2 className="font-bold" style={{ color: colors.black }}>{t('adminRecentUsers')}</h2>
            <Link href="/dashboard/admin/users"
              className="text-xs hover:underline" style={{ color: colors.green }}>
              {t('adminViewAll')}
            </Link>
          </div>
          {recentUsers?.map((u) => {
            const roleInfo = getRoleLabel(u.role)
            return (
              <div key={u.id} className="flex items-center justify-between px-5 py-3 border-b last:border-0"
                style={{ borderColor: colors.border }}>
                <div className="flex min-w-0 items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: colors.green }}>
                    {u.name?.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium" style={{ color: colors.black }}>{u.name}</div>
                    <div className="truncate text-xs" style={{ color: colors.blackLight }}>{contacts.get(u.id)?.email}</div>
                  </div>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: roleInfo.color }}>
                  {roleInfo.label}
                </span>
              </div>
            )
          })}
          {(!recentUsers || recentUsers.length === 0) && (
            <div className="px-5 py-8 text-center text-sm" style={{ color: colors.blackLight }}>
              {t('adminNoUsers')}
            </div>
          )}
        </div>

        {/* 최근 등록 극단 */}
        <div className="rounded-xl border-2 overflow-hidden" style={{ borderColor: colors.border }}>
          <div className="flex items-center justify-between px-5 py-4 border-b"
            style={{ borderColor: colors.border }}>
            <h2 className="font-bold" style={{ color: colors.black }}>{t('adminRecentCompanies')}</h2>
            <Link href="/dashboard/admin/companies"
              className="text-xs hover:underline" style={{ color: colors.green }}>
              {t('adminViewAll')}
            </Link>
          </div>
          {recentCompanies?.map((company) => (
            <div key={company.slug} className="flex items-center justify-between px-5 py-3 border-b last:border-0"
              style={{ borderColor: colors.border }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
                  style={{ backgroundColor: colors.green + '22' }}>
                  🎭
                </div>
                <div>
                  <div className="text-sm font-medium" style={{ color: colors.black }}>{company.name}</div>
                  <div className="text-xs" style={{ color: colors.blackLight }}>/companies/{company.slug}</div>
                </div>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full text-white"
                style={{ backgroundColor: company.is_active ? colors.green : colors.blackLight }}>
                {company.is_active ? t('adminActive') : t('adminInactive')}
              </span>
            </div>
          ))}
          {(!recentCompanies || recentCompanies.length === 0) && (
            <div className="px-5 py-8 text-center text-sm" style={{ color: colors.blackLight }}>
              {t('adminNoCompanies')}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
