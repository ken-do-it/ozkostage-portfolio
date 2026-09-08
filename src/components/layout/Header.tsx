'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import { useTranslations, useLocale } from 'next-intl'
import { setLocale } from '@/actions/locale'
import { useVariant } from '@/components/dev/VariantContext'
import MobileNavigation from '@/components/layout/MobileNavigation'

interface UserProfile {
  name: string
  role: string
}

export default function Header() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [localeChanging, startLocaleTransition] = useTransition()
  const router = useRouter()
  const [supabase] = useState(createClient)
  const t = useTranslations()
  const locale = useLocale()
  const { variant, isDark, toggleDark } = useVariant()

  // 데스크탑 드롭다운 그룹
  type NavChild = { href: string; label: string }
  type NavGroup = { label: string; href: string } | { label: string; children: NavChild[] }
  const NAV_GROUPS: NavGroup[] = [
    { label: t('nav.home'), href: '/' },
    {
      label: locale === 'ko' ? '공연' : 'Shows',
      children: [
        { href: '/productions', label: t('nav.productions') },
        { href: '/events', label: t('nav.events') },
        { href: '/auditions', label: t('nav.auditions') },
      ]
    },
    {
      label: locale === 'ko' ? '공연단체' : 'Organizations',
      children: [
        { href: '/companies', label: t('nav.companies') },
        { href: '/artists', label: t('nav.artists') },
        { href: '/locations', label: t('nav.locations') },
      ]
    },
    { label: t('nav.calendar'), href: '/calendar' },
    { label: t('community.nav'), href: '/community' },
  ]

  const handleLocaleChange = (next: 'ko' | 'en') => {
    if (next === locale || localeChanging) return
    startLocaleTransition(async () => {
      await setLocale(next)
      router.refresh()
    })
  }

  useEffect(() => {
    const getUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser()

      // 세션이 끊겼으면 반드시 비워야 한다. 예전에는 `if (authUser)` 안에서만
      // setUser 를 불러서, 한 번 로그인하면 세션이 끝나도 헤더가 계속 로그인
      // 상태로 남았다. 그래서 눌러봐야 실패하는 메뉴만 보였다.
      if (!authUser) {
        setUser(null)
        return
      }

      const { data } = await supabase
        .from('users')
        .select('name, role')
        .eq('id', authUser.id)
        .single()
      // 프로필 행이 사라진 계정도 마찬가지로 비운다
      setUser(data ?? null)
    }
    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      getUser()
    })

    // 토큰 갱신이 조용히 실패하면 auth 이벤트가 오지 않을 수 있다. 기기가 절전에서
    // 깨어난 뒤가 특히 그렇다. 탭으로 돌아올 때 한 번 더 확인한다.
    const onVisible = () => {
      if (document.visibilityState === 'visible') getUser()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      subscription.unsubscribe()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [supabase])

  const handleLogout = () => {
    setMenuOpen(false)
    // 서버에서 쿠키를 만료시키고 홈으로. 전체 페이지 이동이라 서버 렌더 결과도 갱신된다.
    window.location.assign('/auth/signout?next=/')
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super_admin': return { label: t('roles.super_admin'), color: colors.red }
      case 'company_admin': return { label: t('roles.company_admin'), color: colors.blue }
      case 'artist': return { label: t('roles.artist'), color: colors.green }
      default: return { label: t('roles.user'), color: colors.blackLight }
    }
  }

  const navBg = '#0D1B2A'
  const navBorder = '#1E2F3F'
  const navText = '#F5ECD7'
  const navTextMuted = '#8A9BAB'

  return (
    <header
      className="sticky top-0 z-50 transition-colors duration-300"
      style={{ backgroundColor: navBg, borderBottom: `2px solid ${navBorder}` }}>

      {/* 언어 전환 중 상단 바 */}
      {localeChanging && (
        <div className="absolute top-0 left-0 right-0 h-0.5 z-50 overflow-hidden">
          <div className="h-full animate-pulse"
            style={{ backgroundColor: colors.green, width: '100%' }} />
        </div>
      )}

      {/* 데스크탑 / 모바일 공통 상단바 */}
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* 로고 */}
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <Image
            src="/images/logo-wide9.png"
            alt="OzKoStage"
            width={200}
            height={50}
            className="h-11 w-auto max-w-[168px] object-contain sm:max-w-[200px] md:h-14"
            priority
          />
          {/* <div className="whitespace-nowrap">
            <span className="font-bold text-lg" style={{ color: navText }}>OzKo</span>
            <span className="font-bold text-lg" style={{ color: colors.gold }}>Stage</span>
          </div> */}
        </Link>

        {/* 데스크탑 가운데 메뉴 */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_GROUPS.map((item) => {
            if ('href' in item) {
              return (
                <Link key={item.href} href={item.href}
                  className="px-3 py-2 text-sm font-medium hover:opacity-70 transition whitespace-nowrap rounded-lg"
                  style={{ color: navText }}>
                  {item.label}
                </Link>
              )
            }
            return (
              <div key={item.label} className="relative group">
                <button
                  className="flex items-center gap-1 px-3 py-2 text-sm font-medium hover:opacity-70 transition whitespace-nowrap rounded-lg"
                  style={{ color: navText }}>
                  {item.label}
                  <span className="text-xs opacity-60">▾</span>
                </button>
                <div className="absolute top-full left-0 pt-1 hidden group-hover:block z-50 min-w-32">
                  <div className="rounded-xl border-2 py-1.5 shadow-xl"
                    style={{ backgroundColor: navBg, borderColor: navBorder }}>
                    {item.children.map((child) => (
                      <Link key={child.href} href={child.href}
                        className="block px-4 py-2 text-sm hover:opacity-70 transition whitespace-nowrap"
                        style={{ color: navText }}>
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </nav>

        {/* 오른쪽 영역 */}
        <div className="flex items-center gap-3">

          {/* 검색 — 데스크탑 전용 */}
          <div className="hidden md:block">
            {searchOpen ? (
              <form onSubmit={handleSearch} className="flex items-center gap-2">
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('nav.searchPlaceholder')}
                  className="border-2 rounded-lg px-3 py-1.5 text-sm focus:outline-none w-40"
                  style={{ borderColor: colors.green, color: navText, backgroundColor: navBg }}
                />
                <button type="button"
                  onClick={() => { setSearchOpen(false); setSearchQuery('') }}
                  className="text-sm hover:opacity-70 transition"
                  style={{ color: navTextMuted }}>
                  ✕
                </button>
              </form>
            ) : (
              <button onClick={() => setSearchOpen(true)}
                className="text-lg hover:opacity-70 transition" title="검색">
                🔍
              </button>
            )}
          </div>

          {/* A안 다크모드 토글 — 스위치 */}
          {variant === 'A' && (
            <button
              onClick={toggleDark}
              className="flex items-center gap-1.5 px-1 py-1 rounded-full transition-all hover:opacity-90"
              aria-label="다크모드 토글">
              <span className="text-sm transition-opacity" style={{ opacity: isDark ? 0.4 : 1 }}>☀️</span>
              <div className="relative rounded-full transition-colors duration-300"
                style={{ width: '36px', height: '20px', backgroundColor: isDark ? '#5DBF87' : '#D0CCC4' }}>
                <div className="absolute top-0.5 rounded-full shadow-sm transition-all duration-300"
                  style={{ width: '16px', height: '16px', backgroundColor: '#FFFFFF', left: isDark ? '18px' : '2px' }} />
              </div>
              <span className="text-sm transition-opacity" style={{ opacity: isDark ? 1 : 0.4 }}>🌙</span>
            </button>
          )}

          {/* 언어 토글 */}
          <div className="hidden md:flex items-center gap-0.5 border rounded-lg overflow-hidden text-xs font-medium"
            style={{ borderColor: navBorder, opacity: localeChanging ? 0.5 : 1, transition: 'opacity 0.2s' }}>
            <button
              onClick={() => handleLocaleChange('ko')}
              disabled={localeChanging}
              className="px-2 py-1 transition"
              style={{
                backgroundColor: locale === 'ko' ? colors.green : 'transparent',
                color: locale === 'ko' ? '#fff' : navTextMuted,
              }}>
              KO
            </button>
            <button
              onClick={() => handleLocaleChange('en')}
              disabled={localeChanging}
              className="px-2 py-1 transition"
              style={{
                backgroundColor: locale === 'en' ? colors.green : 'transparent',
                color: locale === 'en' ? '#fff' : navTextMuted,
              }}>
              EN
            </button>
          </div>

          {/* 유저 영역 (데스크탑) */}
          <div className="hidden md:block">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border transition"
                  style={{ borderColor: navBorder, backgroundColor: navBg }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs text-white"
                    style={{ backgroundColor: colors.green }}>
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium" style={{ color: navText }}>{user.name}</span>
                  <span className="text-xs px-1.5 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: getRoleBadge(user.role).color }}>
                    {getRoleBadge(user.role).label}
                  </span>
                  <span style={{ color: navTextMuted }}>▾</span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-11 w-44 rounded-xl shadow-lg border z-50"
                    style={{ backgroundColor: navBg, borderColor: navBorder }}>
                    <Link href="/dashboard" onClick={() => setMenuOpen(false)}
                      className="block px-4 py-3 text-sm hover:opacity-70 transition"
                      style={{ color: navText }}>
                      📋 {t('auth.dashboard')}
                    </Link>
                    <Link href="/dashboard/profile" onClick={() => setMenuOpen(false)}
                      className="block px-4 py-3 text-sm hover:opacity-70 transition border-t"
                      style={{ color: navText, borderColor: navBorder }}>
                      👤 {t('auth.editProfile')}
                    </Link>
                    {(user.role === 'company_admin' || user.role === 'super_admin') && (
                      <Link href="/dashboard/company" onClick={() => setMenuOpen(false)}
                        className="block px-4 py-3 text-sm hover:opacity-70 transition border-t"
                        style={{ color: colors.blueText, borderColor: colors.border }}>
                        🏛️ {t('auth.companyAdmin')}
                      </Link>
                    )}
                    {user.role === 'super_admin' && (
                      <Link href="/dashboard/admin" onClick={() => setMenuOpen(false)}
                        className="block px-4 py-3 text-sm hover:opacity-70 transition border-t"
                        style={{ color: colors.red, borderColor: colors.border }}>
                        ⚙️ {t('auth.admin')}
                      </Link>
                    )}
                    <button onClick={handleLogout}
                      className="block w-full text-left px-4 py-3 text-sm hover:opacity-70 transition border-t"
                      style={{ color: colors.red, borderColor: colors.border }}>
                      🚪 {t('auth.logout')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login"
                  className="px-4 py-1.5 text-sm font-medium rounded-lg border transition hover:opacity-70"
                  style={{ color: navText, borderColor: navBorder }}>
                  {t('auth.login')}
                </Link>
                <Link href="/signup"
                  className="px-4 py-1.5 text-sm font-medium rounded-lg text-white transition hover:opacity-80"
                  style={{ backgroundColor: colors.green }}>
                  {t('auth.signup')}
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
      <MobileNavigation user={user} onLogout={handleLogout} />
    </header>
  )
}
