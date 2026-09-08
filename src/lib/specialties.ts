/**
 * [전문 분야 / 참여 역할 - 공용]
 *
 * 도시 목록(`src/lib/locations.ts`)과 같은 사정입니다. DB(`users.specialty`,
 * `production_members.role_in_production`)에는 **한글 값이 그대로** 저장되므로
 * 값은 두고 표시만 로케일에 맞춰 바꿉니다.
 *
 * 번역은 이미 있는 `artists.specialties.<한글값>` 맵을 씁니다. 아티스트 화면
 * 전용이 아니라 이 분류 체계 전체의 표시 이름이라, 프로필과 출연진 관리도
 * 같은 맵을 참조합니다.
 *
 *   const tArt = useTranslations('artists')
 *   tArt(`specialties.${value}` as Parameters<typeof tArt>[0])
 *
 * 같은 배열이 artists/profile/productions 세 곳에 복제되어 있어 여기로 모았습니다.
 */
export const SPECIALTY_VALUES = [
  '배우',
  '연출',
  '조명',
  '음향',
  '의상',
  '무대미술',
  '안무',
  '극작/작가',
  '음악/악기',
  '분장',
  '영상',
  '기획/제작',
] as const

/** 출연진/스태프 역할 = 전문 분야 + '기타'. **'기타'는 반드시 마지막**이어야 한다 */
export const OTHER_ROLE = '기타'

/**
 * `useMembers.ts` 가 `STAFF_ROLE_VALUES.slice(0, -1)` 로 "기타를 제외한 목록"을
 * 얻으므로 순서를 바꾸지 말 것.
 */
export const STAFF_ROLE_VALUES = [...SPECIALTY_VALUES, OTHER_ROLE] as const
