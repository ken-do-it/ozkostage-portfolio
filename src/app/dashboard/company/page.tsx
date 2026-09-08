'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'

export default function CompanyDashboardHome() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [company, setCompany] = useState<{
    id: string; name: string; slug: string; description: string | null
    logo_url: string | null; website_url: string | null; contact_email: string | null
  } | null>(null)
  const [stats, setStats] = useState({ productions: 0, auditions: 0, notices: 0, members: 0, events: 0 })
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')

      const { data: profile } = await supabase
        .from('users')
        .select('role, company_id')
        .eq('id', user.id)
        .single()

      if (!profile?.company_id) { setLoading(false); return }

      const [companyRes, prodRes, audRes, noticeRes, eventRes] = await Promise.all([
        supabase.from('companies').select('id, name, slug, description, logo_url, website_url, contact_email').eq('id', profile.company_id).single(),
        supabase.from('productions').select('id', { count: 'exact' }).eq('company_id', profile.company_id),
        supabase.from('auditions').select('id', { count: 'exact' }).eq('company_id', profile.company_id),
        supabase.from('notices').select('id', { count: 'exact' }).eq('company_id', profile.company_id),
        supabase.from('events').select('id', { count: 'exact' }).eq('company_id', profile.company_id),
      ])

      if (companyRes.data) setCompany(companyRes.data)

      // 소속 공연의 출연진 수 계산
      let memberCount = 0
      if (prodRes.data && prodRes.data.length > 0) {
        const prodIds = prodRes.data.map((p: { id: string }) => p.id)
        const { count } = await supabase
          .from('production_members')
          .select('id', { count: 'exact' })
          .in('production_id', prodIds)
        memberCount = count ?? 0
      }

      setStats({
        productions: prodRes.count ?? 0,
        auditions: audRes.count ?? 0,
        notices: noticeRes.count ?? 0,
        members: memberCount,
        events: eventRes.count ?? 0,
      })
      setLoading(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><p style={{ color: colors.blackLight }}>{tCommon('loading')}</p></div>

  if (!company) return (
    <div className="text-center py-24">
      <p className="text-lg font-bold mb-2" style={{ color: colors.black }}>{t('compNoCompany')}</p>
      <p className="text-sm" style={{ color: colors.blackLight }}>{t('compNoCompanyHint')}</p>
    </div>
  )

  const menuItems = [
    { href: '/dashboard/company/productions', icon: '🎬', label: t('productionMgmt'), count: stats.productions, desc: t('compMenuProdDesc') },
    { href: '/dashboard/company/auditions', icon: '🎤', label: t('auditionMgmt'), count: stats.auditions, desc: t('compMenuAudDesc') },
    { href: '/dashboard/company/events', icon: '🎪', label: t('eventMgmt'), count: stats.events, desc: t('compMenuEventDesc') },
    { href: '/dashboard/company/notices', icon: '📢', label: t('noticeMgmt'), count: stats.notices, desc: t('compMenuNoticeDesc') },
    { href: '/dashboard/company/members', icon: '👥', label: t('memberMgmt'), count: stats.members, desc: t('compMenuMemberDesc') },
  ]

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-1" style={{ color: colors.black }}>🏛️ {t('companyHome')}</h1>
      <p className="text-sm mb-8" style={{ color: colors.blackLight }}>{t('companyHome')}</p>

      {/* 극단 정보 카드 */}
      <div className="rounded-2xl border-2 p-6 mb-8 flex items-start gap-5"
        style={{ borderColor: colors.border }}>
        <div className="relative w-16 h-16 rounded-full flex items-center justify-center text-3xl flex-shrink-0 overflow-hidden"
          style={{ backgroundColor: colors.green + '22' }}>
          {company.logo_url
            ? <Image src={company.logo_url} alt={company.name} fill sizes="64px" className="object-cover" />
            : '🎭'}
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold mb-1" style={{ color: colors.black }}>{company.name}</h2>
          {company.description && <p className="text-sm mt-1 mb-2" style={{ color: colors.blackLight }}>{company.description}</p>}
          <div className="flex gap-3 mt-2">
            {company.contact_email && (
              <a href={`mailto:${company.contact_email}`}
                className="text-xs hover:opacity-70 transition" style={{ color: colors.blackLight }}>✉️ {company.contact_email}</a>
            )}
            {company.website_url && (
              <a href={company.website_url} target="_blank" rel="noopener noreferrer"
                className="text-xs hover:opacity-70 transition" style={{ color: colors.blue }}>🌐 {t('compWebsite')}</a>
            )}
          </div>
        </div>
        <Link href="/dashboard/company/settings"
          className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-bold border-2 transition hover:opacity-70"
          style={{ color: colors.green, borderColor: colors.green }}>
          {t('compEditInfo')}
        </Link>
      </div>

      {/* 관리 메뉴 그리드 */}
      <div className="grid grid-cols-2 gap-4">
        {menuItems.map((item) => (
          <Link key={item.href} href={item.href}
            className="rounded-2xl border-2 p-5 hover:shadow-md transition group"
            style={{ borderColor: colors.border, backgroundColor: colors.background }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{item.icon}</span>
              <span className="text-2xl font-bold" style={{ color: colors.green }}>{item.count}</span>
            </div>
            <p className="font-bold text-sm mb-0.5 group-hover:opacity-70 transition" style={{ color: colors.black }}>{item.label}</p>
            <p className="text-xs" style={{ color: colors.blackLight }}>{item.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
