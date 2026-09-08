/**
 * [티켓 예매 링크 클릭 추적] - /api/track?prod=<production_id>
 *
 * 리다이렉트 주소는 쿼리스트링이 아니라 DB에 저장된 공연의 ticket_url에서 가져옵니다.
 * (쿼리스트링의 URL을 그대로 믿으면 누구나 이 도메인을 경유해 임의 사이트로
 *  보낼 수 있는 오픈 리다이렉트가 됩니다 — 피싱에 도메인 신뢰도가 악용될 수 있습니다.)
 */
import { createHmac, randomUUID } from 'node:crypto'
import { after, NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createAdminClient } from '@/lib/supabase/admin'
import { isUuid } from '@/lib/apiValidation'

const VISITOR_COOKIE = 'ozko_tracking_id'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365

// 조회는 anon key로 충분하다 — RLS가 is_published까지 확인해 주므로 권한을 넓히지 않는다
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const prodId = searchParams.get('prod')

  if (!isUuid(prodId)) {
    return NextResponse.json({ error: 'Missing production id' }, { status: 400 })
  }

  const { data: production } = await supabase
    .from('productions')
    .select('ticket_url')
    .eq('id', prodId)
    .eq('is_published', true)
    .maybeSingle()

  const ticketUrl = production?.ticket_url
  if (!ticketUrl) {
    return NextResponse.json({ error: 'Ticket link not found' }, { status: 404 })
  }

  // DB 값이라도 한 번 더 확인 — http(s)가 아니면 javascript: 등 위험한 스킴일 수 있다
  let destination: URL
  try {
    destination = new URL(ticketUrl)
  } catch {
    return NextResponse.json({ error: 'Invalid ticket link' }, { status: 400 })
  }
  if (destination.protocol !== 'http:' && destination.protocol !== 'https:') {
    return NextResponse.json({ error: 'Invalid ticket link' }, { status: 400 })
  }

  const existingVisitorId = request.cookies.get(VISITOR_COOKIE)?.value
  const visitorId = isUuid(existingVisitorId) ? existingVisitorId : randomUUID()
  const secret = process.env.TRACKING_HASH_SECRET ?? process.env.SUPABASE_SERVICE_ROLE_KEY

  // 원시 IP는 DB에 저장하지 않는다. 브라우저 식별자는 중복 클릭,
  // 네트워크 식별자는 자동화된 대량 요청만 제한하는 HMAC 해시로만 전달한다.
  const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')?.trim()
    || ''
  const visitorHash = secret
    ? createHmac('sha256', secret).update(`visitor:${visitorId}`).digest('hex')
    : null
  const networkHash = secret && clientIp
    ? createHmac('sha256', secret).update(`network:${clientIp}`).digest('hex')
    : null

  // 통계 기록은 응답 뒤에 실행한다. 중복·대량 요청 또는 DB 오류가 발생해도
  // 사용자의 예매 링크 이동은 항상 정상적으로 진행된다.
  if (visitorHash) {
    after(async () => {
      const { error } = await createAdminClient().rpc('record_ticket_click', {
        p_production_id: prodId,
        p_visitor_hash: visitorHash,
        p_network_hash: networkHash ?? undefined,
      })
      if (error) {
        console.error('[track] 클릭 기록 실패', { prodId, message: error.message })
      }
    })
  } else {
    console.error('[track] 해시 비밀키가 없어 클릭 기록을 건너뜁니다')
  }

  const response = NextResponse.redirect(destination.toString())
  if (!isUuid(existingVisitorId)) {
    response.cookies.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: request.nextUrl.protocol === 'https:',
      path: '/',
      maxAge: COOKIE_MAX_AGE,
    })
  }
  return response
}
