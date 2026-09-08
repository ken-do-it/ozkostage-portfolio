// 값은 DB 에 그대로 저장된다. 목록과 표시 이름은 src/lib/specialties.ts 참고.
export { STAFF_ROLE_VALUES as STAFF_ROLES, OTHER_ROLE } from '@/lib/specialties'

export interface ProductionMember {
  id: string
  user_id: string
  role_in_production: string
  member_type: string
  character_name: string | null
  users: { id: string; name: string; email: string } | null
}

export interface PerformanceSchedule {
  id: string
  show_date: string
  show_time: string | null
  /** 선택 입력. 있으면 시작~종료로 함께 표시한다 */
  show_end_time: string | null
  show_number: number | null
  notes: string | null
}

/**
 * 멤버 검색 결과.
 *
 * **이메일은 없다.** /api/company/members 는 가입 여부를 캐낼 수 없도록 결과에
 * 이메일을 담지 않는다. 예전에는 이 타입에 `email: string` 이 있어서 화면에
 * `이름 (undefined)` 이 찍혔다 — 타입이 실제 응답과 달랐던 것.
 */
export interface UserOption {
  id: string
  name: string
  profile_image_url: string | null
}
