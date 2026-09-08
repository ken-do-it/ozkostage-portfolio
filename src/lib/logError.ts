/**
 * [데이터 조회 오류 로깅]
 *
 * Supabase 쿼리는 실패해도 예외를 던지지 않고 결과 객체의 `error`에 담아 반환한다.
 * 그래서 `error`를 확인하지 않으면 DB 오류·권한(RLS)·컬럼명 문제 등이
 * 화면에서는 단순히 "데이터 없음"처럼 보여 장애 원인 추적이 어렵다.
 *
 * 이 함수로 최소한 서버 로그(예: Vercel Functions 로그)에는 원인이 남게 한다.
 * 화면 렌더링/동작에는 영향을 주지 않는다.
 */
export function logQueryError(context: string, error: unknown): void {
  if (!error) return
  const e = error as { message?: string; code?: string; details?: string; hint?: string }
  console.error(
    `[query:${context}]`,
    e.message ?? error,
    e.code ? `code=${e.code}` : '',
    e.details ?? '',
  )
}
