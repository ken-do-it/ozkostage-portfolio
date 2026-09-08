import { sydneyDateString } from './date'
import { colors } from './colors'

/**
 * DB에 저장된 status 대신 공연 날짜 기반으로 실제 상태를 계산합니다.
 * - performance_end < 오늘 → completed
 * - performance_start <= 오늘 <= performance_end → ongoing
 * - performance_start > 오늘 → upcoming
 * 날짜가 없으면 DB 저장값을 그대로 사용합니다.
 */
export function computeProductionStatus(
  start: string | null | undefined,
  end: string | null | undefined,
  storedStatus: string | null | undefined
): string {
  if (!start) return storedStatus ?? 'upcoming'
  const today = sydneyDateString()
  const effectiveEnd = end ?? start // end가 없으면 시작일 하루만 공연으로 간주
  if (effectiveEnd < today) return 'completed'
  if (start <= today) return 'ongoing'
  return 'upcoming'
}

/**
 * 공연 상태 배지의 문구와 색.
 *
 * 이전에는 화면마다 따로 정의되어 있어서 같은 '공연 예정'이 홈에서는 남색,
 * 공연 목록에서는 파란색으로 보였다. 여기 한 곳만 고치면 전부 바뀐다.
 */
export const STATUS_BADGE: Record<string, { label: string; short: string; color: string }> = {
  upcoming:  { label: '공연 예정', short: '예정',   color: colors.blue },
  ongoing:   { label: '공연중',   short: '공연중', color: colors.green },
  completed: { label: '공연 종료', short: '종료',   color: colors.blackLight },
}

/** 좁은 배지에는 short를 쓴다. 색은 어디서나 같아야 하므로 여기서만 정한다. */
export function getStatusBadge(status: string) {
  return STATUS_BADGE[status] ?? { label: status, short: status, color: colors.blackLight }
}

/**
 * 얼리버드 할인이 아직 유효한지 판단한다.
 *
 * 반드시 시드니 날짜를 기준으로 해야 한다. `new Date()`로 비교하면 서버(UTC)와
 * 시드니(UTC+10/11)의 날짜가 어긋나, 마감일 당일에 화면마다 배지가 다르게 보인다.
 * 마감일이 없으면 할인으로 보지 않는다.
 */
export function isEarlyBirdActive(
  earlyBirdPrice: string | null | undefined,
  earlyBirdDeadline: string | null | undefined,
  today: string = sydneyDateString(),
): boolean {
  if (!earlyBirdPrice || !earlyBirdDeadline) return false
  return earlyBirdDeadline.slice(0, 10) >= today
}
