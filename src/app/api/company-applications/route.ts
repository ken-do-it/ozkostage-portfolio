import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isUuid, logApiError, readJsonObject } from '@/lib/apiValidation'

// 극단 관리자 신청
export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await readJsonObject(req)
  if (!body || !isUuid(body.companyId)) {
    return NextResponse.json({ error: 'Invalid companyId' }, { status: 400 })
  }
  const companyId = body.companyId
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  if (message.length > 1000) {
    return NextResponse.json({ error: '신청 메시지는 1,000자 이하여야 합니다' }, { status: 400 })
  }

  // 이미 소속 극단이 있거나 company_admin이면 신청 불가
  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('role, company_id')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    logApiError('company-application:profile', profileError ?? 'profile_not_found')
    return NextResponse.json({ error: '사용자 정보를 확인하지 못했습니다' }, { status: 500 })
  }

  if (profile?.company_id) {
    return NextResponse.json({ error: '이미 소속된 공연단체가 있습니다' }, { status: 409 })
  }
  if (profile?.role === 'company_admin' || profile?.role === 'super_admin') {
    return NextResponse.json({ error: '이미 관리자 권한이 있습니다' }, { status: 409 })
  }

  const { data: company, error: companyError } = await supabase
    .from('companies')
    .select('id')
    .eq('id', companyId)
    .eq('is_active', true)
    .maybeSingle()

  if (companyError) {
    logApiError('company-application:company', companyError)
    return NextResponse.json({ error: '공연단체 정보를 확인하지 못했습니다' }, { status: 500 })
  }
  if (!company) return NextResponse.json({ error: '등록 가능한 공연단체가 아닙니다' }, { status: 404 })

  // 이미 대기 중인 신청이 있는지 확인
  const { data: existing } = await supabase
    .from('company_applications')
    .select('id, status')
    .eq('user_id', user.id)
    .eq('company_id', companyId)
    .eq('status', 'pending')
    .maybeSingle()

  if (existing?.status === 'pending') {
    return NextResponse.json({ error: '이미 신청 중입니다' }, { status: 409 })
  }

  const { error } = await supabase
    .from('company_applications')
    .insert({ user_id: user.id, company_id: companyId, message: message || null })

  if (error?.code === '23505') {
    return NextResponse.json({ error: '이미 신청 중입니다' }, { status: 409 })
  }
  if (error) {
    logApiError('company-application:create', error)
    return NextResponse.json({ error: '신청을 저장하지 못했습니다' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
