// Supabase join 결과의 공통 타입 정의
// Supabase CLI 생성 타입 대신 수동으로 정의

export type CompanyBrief = {
  id: string
  name: string
  slug: string
}

export type CompanyFull = CompanyBrief & {
  contact_email: string | null
  contact_phone: string | null
  website_url: string | null
  logo_url: string | null
}

export type UserBrief = {
  id: string
  name: string
}

export type UserWithImage = UserBrief & {
  profile_image_url: string | null
  /** 공개 아티스트만 /artists/[id] 페이지가 존재한다. 링크를 걸기 전에 확인할 것 */
  is_artist_public?: boolean | null
}

export type ProductionBrief = {
  id: string
  title: string
  slug: string
  status: string
}

export type AuditionBrief = {
  id: string
  title: string
  type: string | null
  deadline: string | null
}

export type ProductionMember = {
  id: string
  role_in_production: string
  member_type: string
  character_name: string | null
  users: UserWithImage | null
}

// Supabase FK 조인 결과를 단일 객체로 캐스팅하는 헬퍼
export function castSingle<T>(value: unknown): T | null {
  if (!value || (Array.isArray(value) && value.length === 0)) return null
  if (Array.isArray(value)) return value[0] as T
  return value as T
}
