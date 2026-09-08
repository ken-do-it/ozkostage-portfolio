/**
 * [OAuth 인증 콜백 라우트]
 *
 * Supabase의 OAuth 로그인(소셜 로그인) 또는 이메일 인증 완료 후
 * Supabase가 이 URL로 리다이렉트합니다: /auth/callback?code=XXXX
 *
 * 동작 순서:
 * 1. URL에서 'code' 파라미터 추출
 * 2. code를 실제 세션(로그인 토큰)으로 교환
 * 3. 세션을 쿠키에 저장
 * 4. 홈페이지(/)로 리다이렉트
 *
 * 현재 프로젝트는 이메일/비밀번호 로그인만 사용하지만,
 * 소셜 로그인 추가 시 이 파일이 자동으로 활용됩니다.
 */
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'
import { resolveSiteOrigin } from '@/lib/siteUrl'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  // Supabase가 전달한 일회용 인증 코드
  const code = requestUrl.searchParams.get('code')
  const origin = requestUrl.origin

  if (code) {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              )
            } catch {}
          },
        },
      }
    )

    // 인증 코드를 실제 로그인 세션으로 교환 (쿠키에 자동 저장됨)
    await supabase.auth.exchangeCodeForSession(code)
  }

  // 인증 완료 후 홈으로 이동.
  // 로컬에서는 요청 origin 을 그대로 써야 한다. 고정 도메인으로 보내면 세션 쿠키는
  // localhost 에 심어놓고 브라우저만 프로덕션으로 보내 로그인이 풀린 것처럼 보인다.
  return NextResponse.redirect(`${resolveSiteOrigin(origin)}/`)
}