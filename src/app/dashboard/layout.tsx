import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { colors } from '@/lib/colors'
import { getTranslations } from 'next-intl/server'
import SavedToast from '@/components/SavedToast'
import DashboardSidebar from './DashboardSidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('name, role')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  const isAdmin = profile.role === 'super_admin'
  const isCompanyAdmin = profile.role === 'company_admin' || isAdmin

  const t = await getTranslations('dashboard')
  const tCommon = await getTranslations('common')

  const roleLabel =
    profile.role === 'super_admin' ? t('roleAdmin') :
    profile.role === 'company_admin' ? t('roleCompanyAdmin') :
    profile.role === 'artist' ? t('roleArtist') : t('roleMember')

  const roleColor =
    profile.role === 'super_admin' ? colors.red :
    profile.role === 'company_admin' ? colors.blue :
    profile.role === 'artist' ? colors.green : colors.blackLight

  return (
    <div className="min-h-screen flex flex-col md:flex-row" style={{ backgroundColor: colors.background }}>

      <DashboardSidebar
        name={profile.name}
        roleLabel={roleLabel}
        roleColor={roleColor}
        isCompanyAdmin={isCompanyAdmin}
        isAdmin={isAdmin}
        labels={{
          myAccount: t('myAccount'),
          myDashboard: t('myDashboard'),
          editProfile: t('editProfile'),
          bookmarks: t('bookmarks'),
          applications: t('applications'),
          notifications: t('notifications'),
          companySection: t('companySection'),
          companyHome: t('companyHome'),
          productionMgmt: t('productionMgmt'),
          auditionMgmt: t('auditionMgmt'),
          noticeMgmt: t('noticeMgmt'),
          eventMgmt: t('eventMgmt'),
          memberMgmt: t('memberMgmt'),
          adminSection: t('adminSection'),
          adminHome: t('adminHome'),
          adminCompanies: t('adminCompanies'),
          adminUsers: t('adminUsers'),
          adminProductions: t('adminProductions'),
          adminAuditions: t('adminAuditions'),
          adminNotices: t('adminNotices'),
          adminEvents: t('adminEvents'),
          openMenu: t('openMenu'),
          close: tCommon('close'),
        }}
      />

      {/* 메인 콘텐츠 */}
      <main className="flex-1 min-w-0 p-4 pt-5 sm:p-6 md:p-8">
        <Suspense>
          <SavedToast />
        </Suspense>
        <div className="max-w-5xl">
          {children}
        </div>
      </main>

    </div>
  )
}
