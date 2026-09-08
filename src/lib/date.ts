/**
 * [날짜 유틸 — 시드니(Australia/Sydney) 기준]
 *
 * 이 서비스의 사용자는 시드니에 있으므로, 공연 상태·얼리버드/오디션 마감·알림 등
 * "오늘"을 기준으로 하는 날짜 비교는 UTC가 아니라 **시드니 현지 날짜**로 계산해야 한다.
 * (UTC로 계산하면 시드니 자정~오전 사이에 하루가 어긋난다.)
 * Intl API를 쓰면 일광절약시(AEST UTC+10 ↔ AEDT UTC+11)도 자동으로 반영된다.
 */
const SYDNEY_TZ = 'Australia/Sydney'

/** 주어진 시점(기본: 현재)의 시드니 현지 날짜를 'YYYY-MM-DD'로 반환 */
export function sydneyDateString(date: Date = new Date()): string {
  // en-CA 로케일은 'YYYY-MM-DD' 형식을 준다
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SYDNEY_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

/**
 * 앱 로케일('ko' | 'en')을 Intl 로케일로 바꾼다.
 * 호주 서비스이므로 영어는 en-US가 아니라 en-AU(일/월/년)를 쓴다.
 */
export function intlLocale(locale: string): string {
  return locale === 'en' ? 'en-AU' : 'ko-KR'
}

/**
 * 날짜 표시의 단일 진입점.
 *
 * `toLocaleDateString()`을 로케일 없이 호출하면 서버(Vercel)와 브라우저가 서로 다른
 * 로케일을 써서 같은 날짜가 다르게 렌더된다. 반대로 'ko-KR'을 하드코딩하면 영어
 * 사용자에게도 한국식 표기가 나간다. 두 경우 모두 이 함수로 대체한다.
 */
export function formatDate(
  value: string | Date | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'numeric', day: 'numeric' },
): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(intlLocale(locale), options).format(date)
}

/** 'YYYY-MM-DD' 문자열을 시간대 해석 없이 그대로 표시한다 (공연일·마감일 등) */
export function formatDateOnly(
  value: string | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'numeric', day: 'numeric' },
): string {
  if (!value) return ''
  // 'YYYY-MM-DD'를 new Date()에 넣으면 UTC 자정으로 해석돼 시드니에서 하루 밀린다
  return formatDate(`${value.slice(0, 10)}T00:00:00`, locale, options)
}

/**
 * 'HH:MM[:SS]' 형태의 공연 시각을 로케일에 맞게 표시한다.
 *
 * 이전에는 `${ampm} ${h}시 ${m}분` 처럼 한국어 문법이 코드에 박혀 있어 영어로 바꿀 수
 * 없었다. 시각만 다루므로 날짜·시간대는 개입시키지 않는다.
 */
export function formatShowTime(value: string | null | undefined, locale: string): string {
  if (!value) return ''
  const [h, m] = value.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return ''
  const base = new Date(2000, 0, 1, h, m)
  return new Intl.DateTimeFormat(intlLocale(locale), {
    hour: 'numeric',
    minute: m === 0 ? undefined : '2-digit',
  }).format(base)
}

/** 'HH:MM[:SS]' 을 자르기만 한 24시간 표기('14:00')로 반환한다 */
function trimTime(value: string | null | undefined): string {
  return value ? value.slice(0, 5) : ''
}

/**
 * 시작~종료 시각을 한 문자열로 만든다 (로케일 표기).
 *
 * 종료 시간은 선택 입력이라 없을 때가 대부분이다. 없으면 시작만 그대로 돌려주므로
 * 기존 `formatShowTime()` 호출을 그대로 대체할 수 있다.
 */
export function formatTimeRange(
  start: string | null | undefined,
  end: string | null | undefined,
  locale: string,
): string {
  const s = formatShowTime(start, locale)
  if (!s) return ''
  const e = formatShowTime(end, locale)
  return e ? `${s} ~ ${e}` : s
}

/**
 * 목록·달력처럼 폭이 좁은 자리에 쓰는 24시간 표기 범위('14:00 ~ 16:30').
 *
 * 이 자리들은 원래 `time.slice(0, 5)` 를 직접 쓰고 있었다. 로케일 표기로 바꾸면
 * 표 칸이 밀리므로 표기 방식은 그대로 두고 종료 시간만 덧붙인다.
 */
export function formatTimeRangeShort(
  start: string | null | undefined,
  end: string | null | undefined,
): string {
  const s = trimTime(start)
  if (!s) return ''
  const e = trimTime(end)
  return e ? `${s} ~ ${e}` : s
}

/** 시드니 기준 오늘로부터 offsetDays 일 뒤의 날짜를 'YYYY-MM-DD'로 반환 */
export function sydneyDateStringOffset(offsetDays: number): string {
  // 시드니 오늘 날짜를 UTC 자정에 고정한 뒤 정수 일수만 더한다 (DST/시각 영향 없음)
  const base = new Date(`${sydneyDateString()}T00:00:00Z`)
  base.setUTCDate(base.getUTCDate() + offsetDays)
  return base.toISOString().split('T')[0]
}
