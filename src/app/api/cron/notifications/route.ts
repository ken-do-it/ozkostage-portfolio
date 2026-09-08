/**
 * [이메일 알림 Cron Route] - /api/cron/notifications
 *
 * Vercel Cron이 매일 오전 9시(UTC 기준, 한국/시드니 시간대 조정 필요)에 호출합니다.
 * 두 가지 알림을 전송합니다:
 *
 * 1. 오디션 마감 D-7: 지원한 오디션 마감이 7일 남은 경우
 * 2. 북마크 공연 시작 전날: 찜한 공연이 내일 시작하는 경우
 *
 * 보안: CRON_SECRET 환경변수로 무단 호출 차단
 * 권한: SUPABASE_SERVICE_ROLE_KEY로 RLS 우회 (서버 전용)
 */
import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createAdminClient } from '@/lib/supabase/admin'
import { auditionDeadlineEmail, productionStartEmail } from '@/lib/email-templates'
import { makeUnsubscribeUrl } from '@/app/api/unsubscribe/route'
import { sydneyDateString, sydneyDateStringOffset } from '@/lib/date'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM_EMAIL = process.env.EMAIL_FROM ?? 'Korean Theatre Sydney <noreply@koreantheatresydney.com>'

type NotificationUser = { id: string; name: string; email: string }

async function wantsEmailNotifications(
  supabase: ReturnType<typeof createAdminClient>,
  userId: string,
): Promise<boolean> {
  const { data, error } = await supabase.auth.admin.getUserById(userId)
  if (error) throw error
  return data.user.user_metadata?.email_notifications !== false
}

export async function GET(request: Request) {
  // Vercel Cron 인증 확인
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()

  // 알림 날짜 비교는 시드니 현지 날짜 기준 (UTC로 하면 하루 어긋남)
  const todayStr = sydneyDateString()
  const tomorrowStr = sydneyDateStringOffset(1)
  const in7DaysStr = sydneyDateStringOffset(7)

  let totalSent = 0
  const errors: string[] = []

  // ─────────────────────────────────────────────
  // 1. 오디션 마감 D-7 알림
  // ─────────────────────────────────────────────
  try {
    const { data: auditions } = await supabase
      .from('auditions')
      .select('id, title, deadline, companies(name, slug)')
      .eq('deadline', in7DaysStr)
      .eq('is_published', true)

    if (auditions && auditions.length > 0) {
      for (const audition of auditions) {
        // 해당 오디션에 지원한 유저 조회 (불합격 제외)
        const { data: applications } = await supabase
          .from('audition_applications')
          .select('users(id, name, email)')
          .eq('audition_id', audition.id)
          .neq('status', 'rejected')

        if (!applications) continue

        for (const app of applications) {
          const user = app.users as unknown as NotificationUser | null
          if (!user?.email) continue
          if (!(await wantsEmailNotifications(supabase, user.id))) continue

          const company = audition.companies as unknown as { name: string } | null

          const { error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: user.email,
            subject: `[마감 D-7] "${audition.title}" 오디션 마감이 7일 남았습니다`,
            html: auditionDeadlineEmail({
              name: user.name,
              auditionTitle: audition.title,
              companyName: company?.name ?? '',
              deadline: audition.deadline ?? '',
              unsubscribeUrl: makeUnsubscribeUrl(user.id),
            }),
          })

          if (error) {
            errors.push(`audition D-7 to ${user.email}: ${error.message}`)
          } else {
            totalSent++
          }
        }
      }
    }
  } catch (e) {
    errors.push(`audition D-7 fetch error: ${e}`)
  }

  // ─────────────────────────────────────────────
  // 2. 북마크 공연 시작 전날 알림
  // ─────────────────────────────────────────────
  try {
    const { data: productions } = await supabase
      .from('productions')
      .select('id, title, slug, venue, companies(name)')
      .eq('performance_start', tomorrowStr)
      .eq('is_published', true)

    if (productions && productions.length > 0) {
      for (const production of productions) {
        // 해당 공연을 북마크한 유저 조회
        const { data: bookmarks } = await supabase
          .from('bookmarks')
          .select('users(id, name, email)')
          .eq('production_id', production.id)

        if (!bookmarks) continue

        for (const bookmark of bookmarks) {
          const user = bookmark.users as unknown as NotificationUser | null
          if (!user?.email) continue
          if (!(await wantsEmailNotifications(supabase, user.id))) continue

          const company = production.companies as unknown as { name: string } | null

          const { error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: user.email,
            subject: `[내일 공연] 찜한 "${production.title}"이 내일 시작합니다 🎭`,
            html: productionStartEmail({
              name: user.name,
              productionTitle: production.title,
              companyName: company?.name ?? '',
              venue: production.venue ?? '',
              startDate: tomorrowStr,
              slug: production.slug,
              siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ozkostage.com',
              unsubscribeUrl: makeUnsubscribeUrl(user.id),
            }),
          })

          if (error) {
            errors.push(`production start to ${user.email}: ${error.message}`)
          } else {
            totalSent++
          }
        }
      }
    }
  } catch (e) {
    errors.push(`production start fetch error: ${e}`)
  }

  // 응답 본문에만 담으면 아무도 보지 않는다. 크론은 호출자가 없으므로
  // 런타임 로그에 남겨야 발송 실패를 알 수 있다 (예: RESEND_API_KEY 만료).
  if (errors.length > 0) {
    console.error('[cron/notifications] 발송 실패', {
      date: todayStr, sent: totalSent, failed: errors.length, errors,
    })
  }

  return NextResponse.json({
    success: errors.length === 0,
    date: todayStr,
    sent: totalSent,
    ...(errors.length > 0 && { errors }),
  })
}

