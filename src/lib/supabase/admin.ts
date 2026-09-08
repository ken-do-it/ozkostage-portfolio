/**
 * [Supabase 서비스 롤 클라이언트]
 *
 * RLS(Row Level Security)를 우회하여 모든 데이터에 접근합니다.
 * - cron API 라우트 등 서버 사이드 백그라운드 작업에서만 사용
 * - 절대 클라이언트 사이드에서 사용하지 말 것 (서비스 롤 키 노출 위험)
 */
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.generated'

// 클라이언트 번들에 포함되면 안 됨 — 브라우저 환경에서 호출 시 즉시 에러
if (typeof window !== 'undefined') {
  throw new Error('[admin] Supabase admin 클라이언트는 서버에서만 사용할 수 있습니다. 클라이언트 컴포넌트에서 import하지 마세요.')
}

export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}
