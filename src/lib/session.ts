/**
 * [작업 직전 세션 확인]
 *
 * 업로드처럼 서버 권한이 필요한 동작은, 세션이 끊긴 채로 보내면 익명 요청이 되어
 * RLS 에 막힌다. 화면에는 "권한이 없다"고만 보여서 원인이 드러나지 않는다.
 *
 * 실패하는 이유가 둘인데 대응이 서로 다르다.
 *
 *   expired     — 세션 쿠키가 아예 없다. 다시 로그인해야 한다.
 *   unreachable — 쿠키는 있는데 인증 서버 확인에 실패했다. 토큰 갱신이 거부됐거나
 *                 (다른 기기에서 로그아웃해 토큰이 폐기된 경우 포함) 네트워크가
 *                 끊긴 것이다. 이때 "다시 로그인하세요"는 틀린 안내가 된다.
 *
 * 쿠키 존재 여부로 둘을 가른다. @supabase/ssr 의 브라우저 클라이언트는 세션을
 * `sb-` 로 시작하는 쿠키에 두고, httpOnly 가 아니라서 JS 로 읽을 수 있다.
 */
import type { createClient } from '@/lib/supabase/client'

type SupabaseBrowserClient = ReturnType<typeof createClient>

export type SessionCheck =
  | { ok: true }
  | { ok: false; reason: 'expired' | 'unreachable' }

export async function checkSession(
  supabase: SupabaseBrowserClient,
): Promise<SessionCheck> {
  const { data: { user } } = await supabase.auth.getUser()
  if (user) return { ok: true }

  const hasSessionCookie =
    typeof document !== 'undefined' &&
    document.cookie.split('; ').some((c) => c.startsWith('sb-'))

  return { ok: false, reason: hasSessionCookie ? 'unreachable' : 'expired' }
}
