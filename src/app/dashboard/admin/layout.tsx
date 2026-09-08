/**
 * [운영자 영역 공통 가드] - /dashboard/admin/*
 *
 * proxy.ts에도 동일한 role 검사가 있지만, 미들웨어 한 겹에만 의존하지 않기 위한 심층 방어입니다.
 * 이 레이아웃 아래의 모든 페이지는 여기서 super_admin 여부가 먼저 확인되므로,
 * 페이지별로 검사를 빠뜨려도 비운영자에게 렌더링되지 않습니다.
 *
 * 주의: 이것은 화면 접근 차단일 뿐이며, 데이터 자체의 보호는 RLS가 담당합니다.
 */
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'super_admin') redirect('/dashboard')

  return <>{children}</>
}
