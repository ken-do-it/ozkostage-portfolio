'use client'

import { useState } from 'react'
import ProductionCard from '@/components/cards/ProductionCard'
import { colors } from '@/lib/colors'
import { useLocale } from 'next-intl'

type Production = {
  id: string
  title: string
  slug: string
  poster_url: string | null
  status: string
  performance_start: string | null
  performance_end: string | null
  venue: string | null
  ticket_price: string | null
  early_bird_price: string | null
  early_bird_deadline: string | null
  companyName?: string | null
}

export default function ProductionCarousel({ productions }: { productions: Production[] }) {
  const locale = useLocale()
  const [index, setIndex] = useState(0)
  const VISIBLE = 5 // 한 번에 보이는 카드 수
  const canPrev = index > 0
  const canNext = index + VISIBLE < productions.length

  const prev = () => setIndex((i) => Math.max(0, i - 1))
  const next = () => setIndex((i) => Math.min(productions.length - VISIBLE, i + 1))

  // 4개 이하면 캐러셀 불필요
  if (productions.length <= VISIBLE) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {productions.map((p, i) => (
          <ProductionCard key={p.id} {...p} priority={i === 0} locale={locale} />
        ))}
      </div>
    )
  }

  return (
    <div className="relative">
      {/* 캐러셀 트랙 */}
      <div className="overflow-hidden">
        <div
          className="flex gap-4 transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(calc(-${index} * (20% + 0.8rem)))` }}>
          {productions.map((p, i) => (
            <div key={p.id} className="flex-shrink-0" style={{ width: 'calc(20% - 0.64rem)' }}>
              <ProductionCard {...p} priority={i === 0} locale={locale} />
            </div>
          ))}
        </div>
      </div>

      {/* 이전 버튼 */}
      {canPrev && (
        <button
          onClick={prev}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-9 h-9 rounded-full flex items-center justify-center shadow-md border-2 transition hover:opacity-80 z-10"
          style={{ backgroundColor: colors.background, borderColor: colors.border, color: colors.black }}>
          ‹
        </button>
      )}

      {/* 다음 버튼 */}
      {canNext && (
        <button
          onClick={next}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-9 h-9 rounded-full flex items-center justify-center shadow-md border-2 transition hover:opacity-80 z-10"
          style={{ backgroundColor: colors.background, borderColor: colors.border, color: colors.black }}>
          ›
        </button>
      )}

      {/* 도트 인디케이터 */}
      <div className="flex justify-center gap-1.5 mt-4">
        {Array.from({ length: productions.length - VISIBLE + 1 }).map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className="rounded-full transition-all"
            style={{
              width: i === index ? '20px' : '6px',
              height: '6px',
              backgroundColor: i === index ? colors.green : colors.border,
            }}
          />
        ))}
      </div>
    </div>
  )
}
