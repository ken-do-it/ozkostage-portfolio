'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { colors } from '@/lib/colors'

interface Props {
  name: string
  roleLabel: string
  roleColor: string
  isCompanyAdmin: boolean
  isAdmin: boolean
  labels: {
    myAccount: string
    myDashboard: string
    editProfile: string
    bookmarks: string
    applications: string
    notifications: string
    companySection: string
    companyHome: string
    productionMgmt: string
    auditionMgmt: string
    noticeMgmt: string
    eventMgmt: string
    memberMgmt: string
    adminSection: string
    adminHome: string
    adminCompanies: string
    adminUsers: string
    adminProductions: string
    adminAuditions: string
    adminNotices: string
    adminEvents: string
    close: string
    openMenu: string
  }
}

export default function DashboardSidebar({ name, roleLabel, roleColor, isCompanyAdmin, isAdmin, labels }: Props) {
  const [open, setOpen] = useState(false)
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

  const finishDrag = (event: React.TouchEvent) => {
    if (dragStartY.current !== null && event.changedTouches[0].clientY - dragStartY.current > 64) setOpen(false)
    dragStartY.current = null
  }

  const sidebarContent = (
    <div className="flex flex-col h-full py-6 px-3 overflow-y-auto">
      {/* 닫기 버튼 (모바일) */}
      <button
        className="md:hidden self-end mb-3 px-3 py-2 text-sm rounded-lg border"
        style={{ color: '#a1a1a6' }}
        onClick={() => setOpen(false)}
      >
        ✕ {labels.close}
      </button>

      {/* 유저 정보 */}
      <div className="px-3 mb-6">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold mb-2"
          style={{ backgroundColor: colors.green }}>
          {name.charAt(0)}
        </div>
        <div className="font-bold text-sm" style={{ color: '#f5f5f7' }}>{name}</div>
        <div className="text-xs mt-0.5 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: roleColor }} />
          <span style={{ color: '#a1a1a6' }}>{roleLabel}</span>
        </div>
      </div>

      <div className="h-px mx-3 mb-4" style={{ backgroundColor: colors.border }} />

      {/* 공통 메뉴 */}
      <nav className="flex flex-col gap-1">
        <p className="text-xs font-semibold px-3 mb-1" style={{ color: '#a1a1a6' }}>{labels.myAccount}</p>
        {[
          { href: '/dashboard', icon: '📋', label: labels.myDashboard },
          { href: '/dashboard/profile', icon: '👤', label: labels.editProfile },
          { href: '/dashboard/bookmarks', icon: '🔖', label: labels.bookmarks },
          { href: '/dashboard/applications', icon: '📝', label: labels.applications },
          { href: '/dashboard/notifications', icon: '🔔', label: labels.notifications },
        ].map(item => (
          <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:opacity-70 transition"
            style={{ color: '#f5f5f7' }}>
            {item.icon} {item.label}
          </Link>
        ))}
      </nav>

      {/* 슈퍼관리자 메뉴 — 운영자 섹션을 극단 관리보다 위에 표시 */}
      {isAdmin && (
        <>
          <div className="h-px mx-3 my-4" style={{ backgroundColor: colors.border }} />
          <nav className="flex flex-col gap-1">
            <p className="text-xs font-semibold px-3 mb-1" style={{ color: colors.red }}>{labels.adminSection}</p>
            {[
              { href: '/dashboard/admin', icon: '⚙️', label: labels.adminHome },
              { href: '/dashboard/admin/companies', icon: '🏛️', label: labels.adminCompanies },
              { href: '/dashboard/admin/productions', icon: '🎬', label: labels.adminProductions },
              { href: '/dashboard/admin/auditions', icon: '🎤', label: labels.adminAuditions },
              { href: '/dashboard/admin/notices', icon: '📢', label: labels.adminNotices },
              { href: '/dashboard/admin/events', icon: '🎪', label: labels.adminEvents },
              { href: '/dashboard/admin/users', icon: '👥', label: labels.adminUsers },
            ].map(item => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:opacity-70 transition"
                style={{ color: '#f5f5f7' }}>
                {item.icon} {item.label}
              </Link>
            ))}
          </nav>
        </>
      )}

      {/* 극단 관리자 메뉴 — company_admin 전용 (super_admin은 운영자 메뉴 사용) */}
      {isCompanyAdmin && !isAdmin && (
        <>
          <div className="h-px mx-3 my-4" style={{ backgroundColor: colors.border }} />
          <nav className="flex flex-col gap-1">
            <p className="text-xs font-semibold px-3 mb-1" style={{ color: colors.blue }}>{labels.companySection}</p>
            {[
              { href: '/dashboard/company', icon: '🏛️', label: labels.companyHome },
              { href: '/dashboard/company/productions', icon: '🎬', label: labels.productionMgmt },
              { href: '/dashboard/company/auditions', icon: '🎤', label: labels.auditionMgmt },
              { href: '/dashboard/company/notices', icon: '📢', label: labels.noticeMgmt },
              { href: '/dashboard/company/events', icon: '🎪', label: labels.eventMgmt },
              { href: '/dashboard/company/members', icon: '👥', label: labels.memberMgmt },
            ].map(item => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:opacity-70 transition"
                style={{ color: '#f5f5f7' }}>
                {item.icon} {item.label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </div>
  )

  return (
    <>
      {/* 모바일 대시보드 메뉴 — 콘텐츠 흐름 안에 두어 화면을 가리지 않는다 */}
      <button
        className="md:hidden mx-4 mt-4 flex min-h-11 items-center justify-between rounded-xl border px-4 text-sm font-bold"
        style={{ color: colors.black, borderColor: colors.border, backgroundColor: '#fff' }}
        onClick={() => setOpen(true)}
        aria-label={labels.openMenu}
        aria-expanded={open}
        aria-controls="dashboard-mobile-menu"
      >
        <span>☰ {labels.openMenu}</span><span aria-hidden>›</span>
      </button>

      {/* 모바일 오버레이 */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/60"
          onClick={() => setOpen(false)}
        />
      )}

      {/* 모바일 대시보드 메뉴 (아래에서 올라오는 시트) */}
      <aside
        id="dashboard-mobile-menu"
        role="dialog"
        aria-modal={open ? 'true' : undefined}
        aria-hidden={!open}
        inert={!open}
        aria-label={labels.openMenu}
        className={`
          md:hidden fixed inset-x-0 bottom-0 max-h-[88dvh] z-50
          rounded-t-[28px] border-t shadow-2xl overflow-hidden
          transition-transform duration-300 ease-out
          ${open ? 'translate-y-0' : 'translate-y-full pointer-events-none'}
        `}
        style={{ backgroundColor: '#0D1B2A', borderColor: '#26394A' }}
      >
        <div className="touch-none pb-1 pt-3"
          onTouchStart={event => { dragStartY.current = event.touches[0].clientY }}
          onTouchEnd={finishDrag}>
          <div className="mx-auto h-1.5 w-12 rounded-full" style={{ backgroundColor: '#536475' }} />
        </div>
        <div className="max-h-[calc(88dvh-22px)] overflow-y-auto overscroll-contain">
          {sidebarContent}
        </div>
      </aside>

      {/* 데스크탑 사이드바 (항상 표시) */}
      <aside
        className="hidden md:flex flex-col w-56 border-r"
        style={{ borderColor: colors.border, backgroundColor: '#000', minHeight: '100vh' }}
      >
        {sidebarContent}
      </aside>
    </>
  )
}
