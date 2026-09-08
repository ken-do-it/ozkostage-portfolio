'use client'

import CompanyCard from '@/components/cards/CompanyCard'
import { colors } from '@/lib/colors'
import { useState } from 'react'

type Company = {
  id: string
  name: string
  slug: string
  logo_url?: string | null
  city?: string | null
  description?: string | null
  founded_year?: number | null
  website_url?: string | null
  instagram_url?: string | null
}

export default function CompanyCarousel({ companies }: { companies: Company[] }) {
  const [index, setIndex] = useState(0)
  const VISIBLE = 5
  const canPrev = index > 0
  const canNext = index + VISIBLE < companies.length

  const prev = () => setIndex((i) => Math.max(0, i - 1))
  const next = () => setIndex((i) => Math.min(companies.length - VISIBLE, i + 1))

  if (companies.length <= VISIBLE) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {companies.map((c) => <CompanyCard key={c.id} {...c} />)}
      </div>
    )
  }

  return (
    <div className="relative">
      <div className="overflow-hidden">
        <div
          className="flex gap-4 transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(calc(-${index} * (20% + 0.8rem)))` }}>
          {companies.map((c) => (
            <div key={c.id} className="flex-shrink-0" style={{ width: 'calc(20% - 0.64rem)' }}>
              <CompanyCard {...c} />
            </div>
          ))}
        </div>
      </div>

      {canPrev && (
        <button onClick={prev}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-9 h-9 rounded-full flex items-center justify-center shadow-md border-2 transition hover:opacity-80 z-10"
          style={{ backgroundColor: colors.background, borderColor: colors.border, color: colors.black }}>
          ‹
        </button>
      )}
      {canNext && (
        <button onClick={next}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-9 h-9 rounded-full flex items-center justify-center shadow-md border-2 transition hover:opacity-80 z-10"
          style={{ backgroundColor: colors.background, borderColor: colors.border, color: colors.black }}>
          ›
        </button>
      )}

      <div className="flex justify-center gap-1.5 mt-4">
        {Array.from({ length: companies.length - VISIBLE + 1 }).map((_, i) => (
          <button key={i} onClick={() => setIndex(i)}
            className="rounded-full transition-all"
            style={{
              width: i === index ? '20px' : '6px',
              height: '6px',
              backgroundColor: i === index ? colors.green : colors.border,
            }} />
        ))}
      </div>
    </div>
  )
}
