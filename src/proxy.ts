/**
 * [Next.js 미들웨어 - 인증 보호 문지기]
 *
 * 모든 페이지 요청이 실제 페이지에 도달하기 전에 이 파일을 거칩니다.
 * 역할: 로그인이 필요한 페이지(/dashboard)에 비로그인 사용자가 접근하면
 *       자동으로 /login 페이지로 리다이렉트합니다.
 *
 * 흐름: 사용자 요청 → 미들웨어 → 로그인 확인 → 페이지 허용 or /login으로 이동
 */
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  // 기본 응답 객체 생성 (아무 것도 하지 않으면 그냥 통과)
  let supabaseResponse = NextResponse.next({ request })

  // 미들웨어에서 쿠키를 읽고 쓸 수 있는 임시 Supabase 클라이언트 생성
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        // 세션 쿠키를 요청 객체와 응답 객체 양쪽에 동기화
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // 현재 로그인한 사용자 정보 조회 (없으면 null)
  const { data: { user } } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // 1. 로그인이 필요한 보호 경로
  const isProtectedPath = pathname.startsWith('/dashboard')
  if (isProtectedPath && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // 2. 역할 기반 접근 제어 — 로그인 확인 후 DB에서 role 조회
  if (user && isProtectedPath) {
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    const role = profile?.role ?? 'user'

    // /dashboard/admin → super_admin 전용
    if (pathname.startsWith('/dashboard/admin') && role !== 'super_admin') {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }

    // /dashboard/company → company_admin 또는 super_admin 전용
    if (
      pathname.startsWith('/dashboard/company') &&
      role !== 'company_admin' &&
      role !== 'super_admin'
    ) {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

// 미들웨어가 실행될 경로 패턴 설정
// 정적 파일(_next, 이미지, 파비콘 등)은 제외하고 나머지 모든 경로에서 실행
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}