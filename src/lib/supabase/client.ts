/**
 * [브라우저용 Supabase 클라이언트]
 *
 * 'use client' 컴포넌트(클라이언트 사이드)에서 Supabase에 접근할 때 사용합니다.
 * - 로그인, 로그아웃, 실시간 인증 상태 감지 등에 활용
 * - 서버 컴포넌트에서는 server.ts의 createClient()를 사용해야 합니다
 *
 * 환경변수:
 *   NEXT_PUBLIC_SUPABASE_URL  - Supabase 프로젝트 URL
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY - Supabase 공개 API 키 (익명 접근용)
 */
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database.generated'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
