/**
 * [DB 오류를 사용자용 문구로 바꾸기]
 *
 * Postgres/PostgREST 오류를 그대로 화면에 띄우면 두 가지가 문제입니다.
 *   1. 의미가 전달되지 않는다 — 사용자는 무엇을 해야 할지 모른다
 *   2. 스키마 내부가 드러난다 (테이블명, 제약조건명)
 *
 * 실제 사례: 프로필 행이 지워진 계정이 남은 토큰으로 글쓰기를 시도해
 *   `insert or update on table "posts" violates foreign key constraint
 *    "posts_author_id_fkey"`
 * 가 그대로 노출됐습니다.
 */

type DbErrorLike = { message?: string; code?: string } | null | undefined

/** author_id/user_id 외래키 위반 = 내 계정이 DB 에 없다 = 세션이 낡았다 */
export function isStaleAccountError(error: DbErrorLike): boolean {
  if (!error) return false
  const msg = error.message ?? ''
  return (
    error.code === '23503' &&
    (msg.includes('author_id') || msg.includes('user_id'))
  )
}

/**
 * 화면에 보여줄 문구로 변환합니다.
 * 모르는 오류는 `fallback` 을 씁니다 — 원문을 그대로 내보내지 않습니다.
 */
export function toUserMessage(error: DbErrorLike, fallback = '요청을 처리하지 못했습니다. 잠시 후 다시 시도해주세요.'): string {
  if (!error) return fallback
  const msg = error.message ?? ''

  if (isStaleAccountError(error)) {
    return '계정 정보를 찾을 수 없습니다. 다시 로그인해주세요.'
  }
  if (error.code === '42501' || msg.includes('row-level security')) {
    return '권한이 없습니다. 관리자에게 문의해주세요.'
  }
  if (error.code === '23505') {
    return '이미 등록된 항목입니다.'
  }
  if (msg.includes('not-null')) {
    return '필수 항목이 누락되었습니다.'
  }
  return fallback
}
