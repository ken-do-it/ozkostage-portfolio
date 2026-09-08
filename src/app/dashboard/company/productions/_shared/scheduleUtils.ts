export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function getDayKorean(dateStr: string): string {
  const days = ['일', '월', '화', '수', '목', '금', '토']
  return days[new Date(dateStr + 'T00:00:00').getDay()]
}

export function sortSchedules<T extends { show_date: string; show_time: string | null }>(list: T[]): T[] {
  return [...list].sort((a, b) =>
    a.show_date.localeCompare(b.show_date) ||
    (a.show_time ?? '').localeCompare(b.show_time ?? '')
  )
}
