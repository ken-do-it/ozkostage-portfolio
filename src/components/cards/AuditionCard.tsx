import Link from 'next/link'
import { colors } from '@/lib/colors'
import { formatDate } from '@/lib/date'

type Props = {
  id: string
  title: string
  type?: string | null
  deadline?: string | null
  description?: string | null
  companyName?: string | null
  today: string
  /** 'ko' | 'en' — 서버/클라이언트 어디서 쓰이든 표기를 맞추기 위해 넘겨받는다 */
  locale?: string
}

const TYPE_BADGE: Record<string, { label: string; bg: string; color: string }> = {
  cast:  { label: '배우 모집',        bg: colors.blue  + '28', color: colors.blueText  },
  staff: { label: '스태프 모집',      bg: colors.staff + '28',  color: colors.staff        },
  both:  { label: '배우+스태프 모집', bg: colors.green + '28', color: colors.greenText },
}

export default function AuditionCard({ id, title, type, deadline, description, companyName, today, locale = 'ko' }: Props) {
  const daysLeft = deadline
    ? Math.ceil((Date.parse(`${deadline.slice(0, 10)}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000)
    : null
  const isPast = daysLeft !== null && daysLeft < 0
  const urgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7
  const badge = type ? (TYPE_BADGE[type] ?? { label: type, bg: colors.green + '28', color: colors.greenText }) : null

  return (
    <Link href={`/auditions/${id}`}
      className="group flex flex-col gap-2 p-4 rounded-xl transition hover:opacity-80"
      style={{
        backgroundColor: colors.borderA44,
        border: `1px solid ${colors.borderA22}`,
      }}>

      {/* 상단: 배지 + 화살표 */}
      <div className="flex items-center justify-between gap-2">
        {badge ? (
          <span className="text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0"
            style={{ backgroundColor: badge.bg, color: badge.color }}>
            {badge.label}
          </span>
        ) : (
          <span className="text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0"
            style={{ backgroundColor: colors.green + '28', color: colors.greenText }}>
            모집중
          </span>
        )}
        <span className="text-base transition group-hover:translate-x-0.5"
          style={{ color: colors.blackLight }}>›</span>
      </div>

      {/* 제목 */}
      <p className="font-bold text-sm leading-snug line-clamp-2"
        style={{ color: colors.black }}>
        {title}
      </p>

      {/* 설명 (있을 때만) */}
      {description && (
        <p className="text-xs line-clamp-1" style={{ color: colors.blackLight }}>
          {description}
        </p>
      )}

      {/* 하단: 극단 + 마감일 */}
      <div className="flex items-center justify-between gap-2 mt-auto">
        {companyName ? (
          <p className="text-xs truncate" style={{ color: colors.blackLight }}>{companyName}</p>
        ) : <span />}
        {deadline && (
          <p className="text-xs font-medium flex-shrink-0"
            style={{ color: isPast ? colors.blackLight : urgent ? colors.red : colors.blackLight }}>
            {isPast
              ? `마감 ${formatDate(deadline, locale, { month: 'long', day: 'numeric' })}`
              : urgent
                ? `⚡ D-${daysLeft}`
                : `~${formatDate(deadline, locale, { month: 'long', day: 'numeric' })}`}
          </p>
        )}
      </div>

    </Link>
  )
}
