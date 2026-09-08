import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { isUuid, logApiError, readJsonObject } from '@/lib/apiValidation'

// 신청 승인 또는 거절 (super_admin 전용)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!isUuid(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // super_admin 확인
  const { data: profile } = await supabase
    .from('users').select('role').eq('id', user.id).single()
  if (profile?.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await readJsonObject(req)
  const action = body?.action
  if (action !== 'approve' && action !== 'reject') {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  }

  // 사용자 등급과 신청 상태를 하나의 DB 트랜잭션으로 변경한다.
  const { error } = await createAdminClient().rpc('process_company_application', {
    p_application_id: id,
    p_action: action,
    p_actor_id: user.id,
  })

  if (error?.message.includes('application_not_found')) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  if (error?.message.includes('application_already_processed')) {
    return NextResponse.json({ error: '이미 처리된 신청입니다' }, { status: 409 })
  }
  if (error?.message.includes('applicant_no_longer_eligible')) {
    return NextResponse.json({ error: '신청자의 소속 또는 권한이 이미 변경되었습니다' }, { status: 409 })
  }
  if (error) {
    logApiError('company-application:process', error)
    return NextResponse.json({ error: '신청을 처리하지 못했습니다' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
