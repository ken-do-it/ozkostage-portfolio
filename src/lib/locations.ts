/**
 * [지역(도시) 목록 - 공용]
 *
 * DB(`auditions.location`, `events.location`)에는 **한글 값이 그대로** 저장됩니다.
 * 값을 바꾸면 기존 데이터가 전부 어긋나므로, 값은 그대로 두고 **표시만** 로케일에
 * 맞춰 바꿉니다. 번역은 `locations.names.<한글값>` 키에 있습니다.
 *
 * 사용:
 *   const tLoc = useTranslations('locations')
 *   tLoc(`names.${value}` as Parameters<typeof tLoc>[0])
 *
 * 같은 배열이 폼·필터 네 곳에 복제되어 있어 여기로 모았습니다.
 */
export const LOCATION_VALUES = [
  '시드니',
  '멜버른',
  '브리즈번',
  '퍼스',
  '애들레이드',
  '캔버라',
  '골드코스트',
  '온라인',
] as const

export type LocationValue = (typeof LOCATION_VALUES)[number]
