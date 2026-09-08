'use client'

import { useLocale } from 'next-intl'
import { colors } from '@/lib/colors'

export const SUPPORT_URL = 'https://ctee.kr/place/kenjustdoit'

const copy = {
  ko: {
    eyebrow: 'OzKoStage 운영 후원',
    title: '커피 한 잔으로 무대를 응원해 주세요',
    description:
      'OzKoStage는 호주 한인 공연예술 정보를 누구나 무료로 이용할 수 있도록 개인이 운영하고 있습니다.',
    note: '후원 여부와 관계없이 모든 공개 콘텐츠와 기능은 동일하게 제공됩니다.',
    button: '☕ OzKoStage 후원하기',
    label: '새 탭에서 OzKoStage 후원 페이지 열기',
  },
  en: {
    eyebrow: 'Support OzKoStage',
    title: 'Help keep the stage connected',
    description:
      'OzKoStage is independently run so everyone can access Korean-Australian performing arts information for free.',
    note: 'All public content and features remain available whether or not you contribute.',
    button: '☕ Support OzKoStage',
    label: 'Open the OzKoStage support page in a new tab',
  },
} as const

export default function SupportCard() {
  const locale = useLocale()
  const t = locale === 'ko' ? copy.ko : copy.en

  return (
    <div
      className="rounded-2xl border px-5 py-6 sm:px-7 sm:py-7"
      style={{
        borderColor: colors.border,
        backgroundColor: '#fff',
        boxShadow: '0 8px 30px rgba(45,45,45,0.05)',
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7">
        <div
          aria-hidden="true"
          className="w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0"
          style={{ backgroundColor: '#F8EFE2' }}
        >
          ☕
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold mb-1" style={{ color: colors.green }}>
            {t.eyebrow}
          </p>
          <h2 className="text-lg font-bold mb-1.5" style={{ color: colors.black }}>
            {t.title}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: colors.blackLight }}>
            {t.description}
          </p>
          <p className="text-xs mt-2 leading-relaxed" style={{ color: '#777' }}>
            {t.note}
          </p>
        </div>

        <a
          href={SUPPORT_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.label}
          className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition hover:opacity-85"
          style={{ backgroundColor: colors.green }}
        >
          {t.button}
          <span aria-hidden="true" className="ml-1.5">↗</span>
        </a>
      </div>
    </div>
  )
}
