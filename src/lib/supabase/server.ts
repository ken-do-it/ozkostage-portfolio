/**
 * [서버용 Supabase 클라이언트]
 *
 * Server Component, Route Handler, 미들웨어 등 서버 사이드에서 Supabase에 접근할 때 사용합니다.
 * - 쿠키를 통해 로그인 세션을 읽고 저장합니다
 * - async 함수이므로 반드시 await와 함께 사용: const supabase = await createClient()
 *
 * 브라우저 클라이언트(client.ts)와 달리, Next.js의 cookies() API를 이용해
 * 서버에서 인증 상태를 유지합니다.
 */
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database.generated'

export async function createClient() {
  // Next.js 서버에서 현재 요청의 쿠키 저장소를 가져옴
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // 모든 쿠키 읽기
        getAll() {
          return cookieStore.getAll()
        },
        // 쿠키 저장 (세션 갱신 시 호출됨)
        // Server Component에서는 set이 불가능해 try/catch로 감싸 에러를 무시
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
}
