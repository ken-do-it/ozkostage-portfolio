'use client'

import { colors } from '@/lib/colors'

const LOCATIONS = ['시드니', '멜버른', '브리즈번', '퍼스', '애들레이드', '캔버라', '골드코스트', '온라인']

interface Props {
  filter: string
  location: string
  allLabel: string
}

export default function EventLocationFilter({ filter, location, allLabel }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const loc = e.target.value
    const qs = new URLSearchParams()
    if (filter && filter !== 'upcoming') qs.set('filter', filter)
    if (loc) qs.set('location', loc)
    window.location.href = `/events${qs.toString() ? `?${qs}` : ''}`
  }

  return (
    <select
      value={location}
      onChange={handleChange}
      className="border-2 rounded-lg px-3 py-1.5 text-sm focus:outline-none"
      style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
      <option value="">{allLabel}</option>
      {LOCATIONS.map((loc) => (
        <option key={loc} value={loc}>{loc}</option>
      ))}
    </select>
  )
}
