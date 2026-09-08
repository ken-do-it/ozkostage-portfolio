import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createHmac, timingSafeEqual } from 'crypto'

function getUnsubscribeSecret(): string {
  const secret = process.env.UNSUBSCRIBE_SECRET ?? process.env.CRON_SECRET
  if (!secret) throw new Error('UNSUBSCRIBE_SECRET or CRON_SECRET must be configured')
  return secret
}

function makeToken(userId: string): string {
  return createHmac('sha256', getUnsubscribeSecret())
    .update(userId)
    .digest('hex')
}

function isValidToken(userId: string, signature: string): boolean {
  const expected = Buffer.from(makeToken(userId), 'hex')
  const received = Buffer.from(signature, 'hex')
  return received.length === expected.length && timingSafeEqual(received, expected)
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const uid = searchParams.get('uid')
  const sig = searchParams.get('sig')

  if (!uid || !sig || !isValidToken(uid, sig)) {
    return new NextResponse('잘못된 수신거부 링크입니다.', { status: 400 })
  }

  const supabase = createAdminClient()
  const { error } = await supabase.auth.admin.updateUserById(uid, {
    user_metadata: { email_notifications: false },
  })

  if (error) {
    return new NextResponse('처리 중 오류가 발생했습니다.', { status: 500 })
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ozkostage.com'
  return NextResponse.redirect(`${siteUrl}/unsubscribed`)
}

export function makeUnsubscribeUrl(userId: string): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ozkostage.com'
  return `${siteUrl}/api/unsubscribe?uid=${userId}&sig=${makeToken(userId)}`
}
