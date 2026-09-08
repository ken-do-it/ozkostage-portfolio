import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { contactEmail } from '@/lib/email-templates'

const resend = new Resend(process.env.RESEND_API_KEY)

const CONTACT_TYPES = ['버그 신고', '계정 문의', '공연단체 등록 요청', '콘텐츠 신고', '개인정보 삭제 요청', '기타'] as const

// 인메모리 rate limit: IP당 1시간에 최대 3건
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT = 3
const RATE_WINDOW_MS = 60 * 60 * 1000 // 1시간

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return true
  }
  if (entry.count >= RATE_LIMIT) return false
  entry.count++
  return true
}

export async function POST(req: NextRequest) {
  // Rate limiting
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: '잠시 후 다시 시도해주세요 (1시간에 최대 3건)' }, { status: 429 })
  }

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: '잘못된 요청입니다' }, { status: 400 })

  const { name, email, type, message, honeypot } = body as Record<string, string>

  // 봇 방지: honeypot 필드가 채워져 있으면 봇으로 간주
  if (honeypot) {
    return NextResponse.json({ ok: true }) // 조용히 무시
  }

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return NextResponse.json({ error: '필수 항목을 모두 입력해주세요' }, { status: 400 })
  }
  if (name.trim().length > 100 || email.trim().length > 254 || message.trim().length > 5000) {
    return NextResponse.json({ error: 'Input is too long' }, { status: 400 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: '올바른 이메일 주소를 입력해주세요' }, { status: 400 })
  }
  if (!CONTACT_TYPES.includes(type as typeof CONTACT_TYPES[number])) {
    return NextResponse.json({ error: '문의 유형을 선택해주세요' }, { status: 400 })
  }
  if (message.trim().length < 10) {
    return NextResponse.json({ error: '문의 내용을 10자 이상 입력해주세요' }, { status: 400 })
  }

  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@ozkostage.com'

  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM ?? 'Korean Theatre Sydney <noreply@ozkostage.com>',
    to: adminEmail,
    replyTo: email.trim(),
    subject: `[OzKoStage 문의] ${type} — ${name.trim()}`,
    html: contactEmail({
      senderName: name.trim(),
      senderEmail: email.trim(),
      type,
      message: message.trim(),
    }),
  })

  if (error) {
    console.error('Contact email error:', JSON.stringify(error))
    return NextResponse.json({ error: '발송에 실패했습니다. 잠시 후 다시 시도해주세요' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
