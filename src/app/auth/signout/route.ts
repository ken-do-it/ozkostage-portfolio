/**
 * [로그아웃 라우트]
 *
 * 브라우저에서 `supabase.auth.signOut()` 만 부르면 로그아웃이 조용히 실패할 수 있다.
 * signOut 은 Supabase 에 로그아웃 요청을 보내는데, **그 요청이 실패하면 로컬 세션을
 * 지우지 않고 에러만 돌려준다.** 기기가 절전에서 깨어난 직후처럼 네트워크가 불안정한
 * 순간에 자동 로그아웃이 돌면, 화면만 /login 으로 넘어가고 세션은 그대로 남는다.
 * 그래서 "로그인 페이지가 떴는데 실제로는 로그인된 상태"가 된다.
 *
 * 서버에서 쿠키를 직접 만료시키면 Supabase 응답과 무관하게 확실히 끊긴다.
 * 전체 페이지 이동이라 헤더 등 서버 렌더 결과도 함께 갱신된다.
 *
 * GET 인 이유: IdleGuard 처럼 화면 전환이 필요한 곳에서 `location.assign()` 한 줄로
 * 부를 수 있어야 한다. 외부 사이트가 이 주소를 열게 만들어 사용자를 로그아웃시킬 수는
 * 있지만, 그 피해는 '다시 로그인해야 함'에 그친다.
 */
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { resolveSiteOrigin } from '@/lib/siteUrl'
import { isInternalPath } from '@/lib/report'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const origin = resolveSiteOrigin(requestUrl.origin)

  // 돌아갈 곳. 외부 주소로 튕기지 않도록 내부 경로만 받는다.
  const next = requestUrl.searchParams.get('next')
  const destination = isInternalPath(next) ? next : '/login'

  const response = NextResponse.redirect(`${origin}${destination}`)

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // scope 를 'local' 로 두는 이유:
  //
  // 기본값 'global' 은 그 계정의 **모든 기기·모든 탭** 리프레시 토큰을 폐기한다.
  // 폰에서 로그아웃했다고 노트북에서 쓰던 세션까지 죽는 건 이 서비스에 과하다.
  // 게다가 죽은 쪽은 쿠키만 남아서, 화면은 로그인 상태인데 요청은 전부 거부되는
  // 상태가 된다. 원인을 알아채기 어려운 종류의 고장이다.
  //
  // 이 요청이 실패해도 아래에서 쿠키를 지우므로 이 기기에서는 확실히 로그아웃된다.
  try {
    await supabase.auth.signOut({ scope: 'local' })
  } catch {
    // 네트워크 실패는 무시한다 — 쿠키 제거가 본체다
  }

  // signOut 이 실패해 쿠키가 남았을 수 있으니 직접 만료시킨다.
  // Supabase 세션 쿠키는 `sb-<프로젝트ref>-auth-token` 형태이고, 토큰이 길면
  // `.0`, `.1` 로 쪼개져 여러 개가 된다. 접두사로 한꺼번에 지운다.
  for (const cookie of request.cookies.getAll()) {
    if (cookie.name.startsWith('sb-')) {
      response.cookies.set(cookie.name, '', { path: '/', maxAge: 0 })
    }
  }

  // 뒤로가기로 로그인 상태의 캐시가 되살아나지 않게 한다
  response.headers.set('Cache-Control', 'no-store, max-age=0')

  return response
}
