'use client'

import AuditionCard from '@/components/cards/AuditionCard'
import { colors } from '@/lib/colors'
import { useState } from 'react'
import { useLocale } from 'next-intl'

type Audition = {
  id: string
  title: string
  type?: string | null
  deadline?: string | null
  description?: string | null
  companyName?: string | null
}

const PAGE = 6   // 한 페이지에 카드 6개 (2열 × 3행)

export default function AuditionCarousel({ auditions, today }: { auditions: Audition[]; today: string }) {
  const locale = useLocale()
  const [page, setPage] = useState(0)
  const totalPages = Math.ceil(auditions.length / PAGE)
  const visible = auditions.slice(page * PAGE, page * PAGE + PAGE)

  const canPrev = page > 0
  const canNext = page < totalPages - 1

  return (
    <div>
      {/* 카드 그리드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {visible.map((a) => <AuditionCard key={a.id} {...a} today={today} locale={locale} />)}
      </div>

      {/* 페이지네이션 (항목이 많을 때만) */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-5">
          <button
            onClick={() => setPage(p => p - 1)} disabled={!canPrev}
            className="w-8 h-8 rounded-full flex items-center justify-center border transition disabled:opacity-30 hover:opacity-70"
            style={{ backgroundColor: colors.background, borderColor: colors.border, color: colors.black }}>
            ‹
          </button>

          <div className="flex gap-1.5">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button key={i} onClick={() => setPage(i)}
                className="rounded-full transition-all"
                style={{
                  width: i === page ? '20px' : '6px',
                  height: '6px',
                  backgroundColor: i === page ? colors.green : colors.border,
                }} />
            ))}
          </div>

          <button
            onClick={() => setPage(p => p + 1)} disabled={!canNext}
            className="w-8 h-8 rounded-full flex items-center justify-center border transition disabled:opacity-30 hover:opacity-70"
            style={{ backgroundColor: colors.background, borderColor: colors.border, color: colors.black }}>
            ›
          </button>
        </div>
      )}
    </div>
  )
}
