'use client'

import Link from 'next/link'
import { useLocale } from 'next-intl'
import { SUPPORT_URL } from '@/components/SupportCard'

const DARK_CARD = '#1d1d1f'
const TEXT_LIGHT = '#f5f5f7'
const MUTED_LIGHT = '#a1a1a6'
const MUTED_BOTTOM = '#555'
const DIVIDER = 'rgba(255,255,255,0.1)'

export default function Footer() {
  const year = new Date().getFullYear()
  const locale = useLocale()
  const supportLabel = locale === 'ko' ? '☕ OzKoStage 후원하기' : '☕ Support OzKoStage'

  return (
    <footer style={{ backgroundColor: DARK_CARD }} className="px-4 py-12">
      <div className="max-w-5xl mx-auto">

        {/* 상단: 브랜딩 + 링크 컬럼 */}
        <div
          className="flex flex-col md:flex-row items-start justify-between gap-8 pb-8 mb-6"
          style={{ borderBottom: `1px solid ${DIVIDER}` }}
        >
          {/* 로고 + 소개 */}
          <div>
            <p
              className="font-semibold text-lg mb-1"
              style={{ color: TEXT_LIGHT, letterSpacing: '-0.02em' }}
            >
              OzKoStage
            </p>
            <p className="text-xs max-w-xs leading-relaxed" style={{ color: MUTED_LIGHT }}>
              {locale === 'ko' ? (
                <>호주 한인 공연예술 단체의 공연, 오디션,<br />아티스트 정보를 한 플랫폼에서 확인하세요</>
              ) : (
                <>Discover Korean performing arts, auditions,<br />and artists across Australia</>
              )}
            </p>
          </div>

          {/* 링크 컬럼 */}
          <div className="flex gap-12 text-xs" style={{ color: MUTED_LIGHT }}>
            <div className="flex flex-col gap-2.5">
              <span
                className="font-semibold mb-1"
                style={{ color: TEXT_LIGHT, fontSize: '11px', letterSpacing: '0.04em' }}
              >
                {locale === 'ko' ? '공연' : 'Performances'}
              </span>
              <Link href="/productions" className="hover:text-white transition">{locale === 'ko' ? '공연 목록' : 'Productions'}</Link>
              <Link href="/auditions" className="hover:text-white transition">{locale === 'ko' ? '오디션' : 'Auditions'}</Link>
              <Link href="/calendar" className="hover:text-white transition">{locale === 'ko' ? '캘린더' : 'Calendar'}</Link>
            </div>
            <div className="flex flex-col gap-2.5">
              <span
                className="font-semibold mb-1"
                style={{ color: TEXT_LIGHT, fontSize: '11px', letterSpacing: '0.04em' }}
              >
                {locale === 'ko' ? '커뮤니티' : 'Community'}
              </span>
              <Link href="/artists" className="hover:text-white transition">{locale === 'ko' ? '아티스트' : 'Artists'}</Link>
              <Link href="/companies" className="hover:text-white transition">{locale === 'ko' ? '공연단체' : 'Organizations'}</Link>
              <Link href="/events" className="hover:text-white transition">{locale === 'ko' ? '이벤트' : 'Events'}</Link>
              <Link href="/community" className="hover:text-white transition">{locale === 'ko' ? '커뮤니티' : 'Community'}</Link>
            </div>
          </div>
        </div>

        {/* 하단: 저작권 + 법적 링크 */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <p className="text-xs" style={{ color: MUTED_BOTTOM, letterSpacing: '-0.01em' }}>
            © {year} OzKoStage. All rights reserved.
          </p>
          <Link href="/about" className="text-xs hover:text-white transition" style={{ color: MUTED_BOTTOM }}>{locale === 'ko' ? '소개' : 'About'}</Link>
          <Link href="/blog" className="text-xs hover:text-white transition" style={{ color: MUTED_BOTTOM }}>{locale === 'ko' ? '개발 블로그' : 'Development Blog'}</Link>
          <Link href="/privacy" className="text-xs hover:text-white transition" style={{ color: MUTED_BOTTOM }}>{locale === 'ko' ? '개인정보처리방침' : 'Privacy Policy'}</Link>
          <Link href="/terms" className="text-xs hover:text-white transition" style={{ color: MUTED_BOTTOM }}>{locale === 'ko' ? '이용약관' : 'Terms'}</Link>
          <Link href="/contact" className="text-xs hover:text-white transition" style={{ color: MUTED_BOTTOM }}>{locale === 'ko' ? '문의하기' : 'Contact'}</Link>
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs hover:text-white transition"
            style={{ color: MUTED_LIGHT }}
          >
            {supportLabel} ↗
          </a>
        </div>

      </div>
    </footer>
  )
}
