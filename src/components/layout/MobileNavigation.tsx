'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { setLocale } from '@/actions/locale'
import { colors } from '@/lib/colors'

type UserProfile = { name: string; role: string }

type Props = {
  user: UserProfile | null
  onLogout: () => void
}

function NavIcon({ name }: { name: 'home' | 'shows' | 'community' | 'account' | 'more' }) {
  const paths = {
    home: <><path d="M3 10.8 12 3l9 7.8" /><path d="M5.5 9.7V21h13V9.7" /></>,
    shows: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m8 3 2 4M16 3l-2 4M8 12h8" /></>,
    community: <><path d="M20 15a4 4 0 0 1-4 4H8l-5 2 1.5-4A7 7 0 0 1 3 13V9a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4Z" /><path d="M8 10h8M8 14h5" /></>,
    account: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  }
  return <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

export default function MobileNavigation({ user, onLogout }: Props) {
  const t = useTranslations()
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [localeChanging, startLocaleTransition] = useTransition()
  const dragStartY = useRef<number | null>(null)

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname.startsWith(href)
  const close = () => setOpen(false)
  const changeLocale = (nextLocale: 'ko' | 'en') => {
    if (nextLocale === locale || localeChanging) return
    startLocaleTransition(async () => {
      await setLocale(nextLocale)
      router.refresh()
    })
  }
  const search = (event: React.FormEvent) => {
    event.preventDefault()
    if (!query.trim()) return
    router.push(`/search?q=${encodeURIComponent(query.trim())}`)
    setQuery('')
    close()
  }
  const finishDrag = (event: React.TouchEvent) => {
    if (dragStartY.current !== null && event.changedTouches[0].clientY - dragStartY.current > 64) close()
    dragStartY.current = null
  }

  const primaryItems = [
    { href: '/', label: t('nav.home'), icon: 'home' as const },
    { href: '/productions', label: t('nav.productions'), icon: 'shows' as const },
    { href: '/community', label: t('community.nav'), icon: 'community' as const },
    { href: user ? '/dashboard' : '/login', label: t('mobileNav.my'), icon: 'account' as const },
  ]
  const exploreItems = [
    { href: '/events', label: t('nav.events') },
    { href: '/auditions', label: t('nav.auditions') },
    { href: '/companies', label: t('nav.companies') },
    { href: '/artists', label: t('nav.artists') },
    { href: '/locations', label: t('nav.locations') },
    { href: '/calendar', label: t('nav.calendar') },
  ]

  return (
    <>
      <nav
        className="mobile-bottom-nav !fixed !inset-x-0 !bottom-0 !z-50 !grid !grid-cols-5 md:!hidden"
        aria-label={t('mobileNav.primaryLabel')}
      >
        {primaryItems.map(item => {
          const active = isActive(item.href)
          return (
            <Link key={item.href} href={item.href} className="mobile-bottom-nav__item !flex !min-h-[54px] !min-w-0 !flex-col !items-center !justify-center !gap-[3px]"
              aria-current={active ? 'page' : undefined} style={{ color: active ? colors.green : '#7d8792' }}>
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
            </Link>
          )
        })}
        <button type="button" onClick={() => setOpen(true)} className="mobile-bottom-nav__item !flex !min-h-[54px] !min-w-0 !flex-col !items-center !justify-center !gap-[3px]"
          aria-expanded={open} aria-controls="mobile-more-sheet" style={{ color: open ? colors.green : '#7d8792' }}>
          <NavIcon name="more" />
          <span>{t('mobileNav.more')}</span>
        </button>
      </nav>

      {open && (
        <div className="fixed inset-0 z-[70] md:hidden" role="presentation">
          <button type="button" aria-label={t('common.close')} className="absolute inset-0 bg-black/55" onClick={close} />
          <section id="mobile-more-sheet" role="dialog" aria-modal="true" aria-labelledby="mobile-more-title"
            className="mobile-menu-sheet absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-[28px] border-t shadow-2xl"
            style={{ backgroundColor: '#0D1B2A', borderColor: '#26394A', color: '#F5ECD7' }}>
            <div className="touch-none pb-2 pt-3" onTouchStart={event => { dragStartY.current = event.touches[0].clientY }} onTouchEnd={finishDrag}>
              <div className="mx-auto h-1.5 w-12 rounded-full" style={{ backgroundColor: '#536475' }} />
            </div>
            <div className="flex items-center justify-between px-5 pb-3">
              <div><p id="mobile-more-title" className="text-lg font-bold">{t('mobileNav.moreMenu')}</p><p className="text-xs" style={{ color: '#9AA8B5' }}>{t('mobileNav.swipeHint')}</p></div>
              <button type="button" onClick={close} className="flex h-10 w-10 items-center justify-center rounded-full border text-xl" style={{ borderColor: '#2B3E50' }} aria-label={t('common.close')}>×</button>
            </div>

            <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(24px+env(safe-area-inset-bottom))]">
              <form onSubmit={search} className="mb-5 flex gap-2">
                <input value={query} onChange={event => setQuery(event.target.value)} placeholder={t('nav.searchPlaceholder')}
                  className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm outline-none" style={{ borderColor: '#314659', backgroundColor: '#142536', color: '#F5ECD7' }} />
                <button type="submit" className="rounded-xl px-4 font-semibold text-white" style={{ backgroundColor: colors.green }} aria-label={t('mobileNav.search')}>⌕</button>
              </form>

              <div className="mb-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em]" style={{ color: '#8293A3' }}>{t('mobileNav.explore')}</p>
                <div className="overflow-hidden rounded-2xl border" style={{ borderColor: '#26394A' }}>
                  {exploreItems.map((item, index) => (
                    <Link key={item.href} href={item.href} onClick={close}
                      className="flex min-h-12 items-center justify-between px-4 py-3 text-sm font-medium transition active:bg-white/10"
                      style={{ borderTop: index ? '1px solid #26394A' : undefined }}>
                      <span>{item.label}</span><span aria-hidden style={{ color: '#718292' }}>›</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em]" style={{ color: '#8293A3' }}>{t('mobileNav.language')}</p>
                <div className="grid grid-cols-2 rounded-xl border p-1" style={{ borderColor: '#26394A', backgroundColor: '#142536' }}>
                  {(['ko', 'en'] as const).map(item => (
                    <button key={item} type="button" disabled={localeChanging} onClick={() => changeLocale(item)}
                      className="rounded-lg py-2 text-sm font-bold transition" style={{ backgroundColor: locale === item ? colors.green : 'transparent', color: locale === item ? '#fff' : '#9AA8B5' }}>
                      {item.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {user ? (
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em]" style={{ color: '#8293A3' }}>{t('mobileNav.account')}</p>
                  <div className="overflow-hidden rounded-2xl border" style={{ borderColor: '#26394A' }}>
                    <div className="flex items-center gap-3 px-4 py-3" style={{ backgroundColor: '#142536' }}>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white" style={{ backgroundColor: colors.green }}>{user.name.charAt(0)}</span>
                      <div className="min-w-0"><p className="truncate text-sm font-bold">{user.name}</p><p className="text-xs" style={{ color: '#8FA0AF' }}>{t(`roles.${user.role}`)}</p></div>
                    </div>
                    <Link href="/dashboard" onClick={close} className="flex min-h-12 items-center justify-between border-t px-4 py-3 text-sm" style={{ borderColor: '#26394A' }}><span>{t('auth.dashboard')}</span><span aria-hidden>›</span></Link>
                    <Link href="/dashboard/profile" onClick={close} className="flex min-h-12 items-center justify-between border-t px-4 py-3 text-sm" style={{ borderColor: '#26394A' }}><span>{t('auth.editProfile')}</span><span aria-hidden>›</span></Link>
                    {(user.role === 'company_admin' || user.role === 'super_admin') && <Link href="/dashboard/company" onClick={close} className="flex min-h-12 items-center justify-between border-t px-4 py-3 text-sm" style={{ borderColor: '#26394A' }}><span>{t('auth.companyAdmin')}</span><span aria-hidden>›</span></Link>}
                    {user.role === 'super_admin' && <Link href="/dashboard/admin" onClick={close} className="flex min-h-12 items-center justify-between border-t px-4 py-3 text-sm" style={{ borderColor: '#26394A' }}><span>{t('auth.admin')}</span><span aria-hidden>›</span></Link>}
                    <button type="button" onClick={onLogout} className="w-full border-t px-4 py-3 text-left text-sm font-semibold" style={{ borderColor: '#26394A', color: '#ff6961' }}>{t('auth.logout')}</button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3"><Link href="/login" onClick={close} className="rounded-xl border py-3 text-center text-sm font-bold" style={{ borderColor: '#314659' }}>{t('auth.login')}</Link><Link href="/signup" onClick={close} className="rounded-xl py-3 text-center text-sm font-bold text-white" style={{ backgroundColor: colors.green }}>{t('auth.signup')}</Link></div>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  )
}
