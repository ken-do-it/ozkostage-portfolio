/**
 * [이메일 HTML 템플릿]
 *
 * Resend를 통해 발송하는 이메일의 HTML 본문을 생성합니다.
 * 모든 사용자 입력값은 escapeHtml()로 XSS를 방지합니다.
 */

// HTML 특수문자 이스케이프 — XSS 방지
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}

// 공통 이메일 외곽 레이아웃
function emailWrapper(content: string, unsubscribeUrl?: string): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ozkostage.com'
  const unsubUrl = unsubscribeUrl ?? `${siteUrl}/dashboard/profile`

  return `<!DOCTYPE html>
<html lang="ko">
<body style="margin:0;padding:0;background:#f9f7f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:40px auto;padding:0 16px;">
    <div style="background:#fff;border-radius:16px;padding:40px;border:1px solid #e5e5e5;">

      <div style="text-align:center;margin-bottom:32px;">
        <p style="margin:0;font-size:13px;color:#999;letter-spacing:0.05em;">🎭 KOREAN THEATRE IN SYDNEY</p>
      </div>

      ${content}

      <div style="text-align:center;padding-top:24px;border-top:1px solid #f0f0f0;">
        <p style="margin:0;font-size:12px;color:#bbb;">OzKoStage</p>
        <p style="margin:8px 0 0;font-size:11px;color:#ccc;">
          더 이상 알림을 받고 싶지 않으신가요?
          <a href="${unsubUrl}" style="color:#aaa;text-decoration:underline;">수신거부</a>
        </p>
      </div>

    </div>
  </div>
</body>
</html>`
}

/**
 * 오디션 마감 D-7 알림 이메일
 */
export function auditionDeadlineEmail(params: {
  name: string
  auditionTitle: string
  companyName: string
  deadline: string
  unsubscribeUrl?: string
}): string {
  const { name, auditionTitle, companyName, deadline, unsubscribeUrl } = params
  const safeName = escapeHtml(name)
  const safeTitle = escapeHtml(auditionTitle)
  const safeCompany = escapeHtml(companyName)
  const safeDeadline = escapeHtml(deadline)

  return emailWrapper(`
    <h2 style="margin:0 0 8px;font-size:20px;color:#1a1a1a;">안녕하세요, ${safeName}님!</h2>
    <p style="margin:0 0 24px;color:#555;line-height:1.7;font-size:15px;">
      지원하신 오디션 마감까지 <strong style="color:#e53935;">7일</strong> 남았습니다.<br>
      추가 서류나 포트폴리오가 필요하다면 지금 준비하세요!
    </p>

    <div style="background:#fafafa;border-radius:12px;padding:20px 24px;border:1px solid #eeeeee;margin-bottom:28px;">
      <p style="margin:0 0 6px;font-size:16px;font-weight:700;color:#1a1a1a;">${safeTitle}</p>
      ${safeCompany ? `<p style="margin:0 0 6px;font-size:13px;color:#666;">🏛️ ${safeCompany}</p>` : ''}
      <p style="margin:0;font-size:13px;color:#e53935;font-weight:600;">📅 마감일: ${safeDeadline}</p>
    </div>
  `, unsubscribeUrl)
}

/**
 * 문의하기 폼 관리자 알림 이메일
 */
export function contactEmail(params: {
  senderName: string
  senderEmail: string
  type: string
  message: string
}): string {
  const { senderName, senderEmail, type, message } = params
  const safeName = escapeHtml(senderName)
  const safeEmail = escapeHtml(senderEmail)
  const safeType = escapeHtml(type)
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>')
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ozkostage.com'

  return `<!DOCTYPE html>
<html lang="ko">
<body style="margin:0;padding:0;background:#f9f7f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:40px auto;padding:0 16px;">
    <div style="background:#fff;border-radius:16px;padding:40px;border:1px solid #e5e5e5;">

      <div style="text-align:center;margin-bottom:32px;">
        <p style="margin:0;font-size:13px;color:#999;letter-spacing:0.05em;">🎭 OZKOSTAGE 문의 알림</p>
      </div>

      <h2 style="margin:0 0 20px;font-size:18px;color:#1a1a1a;">새 문의가 도착했습니다</h2>

      <div style="background:#fafafa;border-radius:12px;padding:20px 24px;border:1px solid #eeeeee;margin-bottom:24px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;color:#888;width:80px;">문의 유형</td><td style="padding:6px 0;color:#1a1a1a;font-weight:600;">${safeType}</td></tr>
          <tr><td style="padding:6px 0;color:#888;">이름</td><td style="padding:6px 0;color:#1a1a1a;">${safeName}</td></tr>
          <tr><td style="padding:6px 0;color:#888;">이메일</td><td style="padding:6px 0;color:#1a1a1a;">${safeEmail}</td></tr>
        </table>
      </div>

      <div style="background:#fafafa;border-radius:12px;padding:20px 24px;border:1px solid #eeeeee;margin-bottom:28px;">
        <p style="margin:0 0 10px;font-size:13px;color:#888;">문의 내용</p>
        <p style="margin:0;font-size:14px;color:#1a1a1a;line-height:1.8;">${safeMessage}</p>
      </div>

      <div style="text-align:center;">
        <a href="mailto:${safeEmail}"
          style="display:inline-block;background:#2e7d32;color:#fff;text-decoration:none;padding:12px 24px;border-radius:10px;font-size:14px;font-weight:700;">
          ${safeName}님에게 답장하기
        </a>
      </div>

      <div style="text-align:center;padding-top:24px;border-top:1px solid #f0f0f0;margin-top:28px;">
        <p style="margin:0;font-size:12px;color:#bbb;"><a href="${siteUrl}" style="color:#bbb;text-decoration:none;">OzKoStage</a></p>
      </div>

    </div>
  </div>
</body>
</html>`
}

/**
 * 북마크 공연 시작 전날 알림 이메일
 */
export function productionStartEmail(params: {
  name: string
  productionTitle: string
  companyName: string
  venue: string
  startDate: string
  slug: string
  siteUrl: string
  unsubscribeUrl?: string
}): string {
  const { name, productionTitle, companyName, venue, startDate, slug, siteUrl, unsubscribeUrl } = params
  const safeName = escapeHtml(name)
  const safeTitle = escapeHtml(productionTitle)
  const safeCompany = escapeHtml(companyName)
  const safeVenue = escapeHtml(venue)
  const safeDate = escapeHtml(startDate)
  const safeSlug = encodeURIComponent(slug)

  return emailWrapper(`
    <h2 style="margin:0 0 8px;font-size:20px;color:#1a1a1a;">안녕하세요, ${safeName}님!</h2>
    <p style="margin:0 0 24px;color:#555;line-height:1.7;font-size:15px;">
      찜하신 공연이 <strong style="color:#2e7d32;">내일</strong> 시작합니다! 🎉<br>
      잊지 말고 관람 준비하세요.
    </p>

    <div style="background:#fafafa;border-radius:12px;padding:20px 24px;border:1px solid #eeeeee;margin-bottom:28px;">
      <p style="margin:0 0 6px;font-size:17px;font-weight:700;color:#1a1a1a;">${safeTitle}</p>
      ${safeCompany ? `<p style="margin:0 0 6px;font-size:13px;color:#666;">🏛️ ${safeCompany}</p>` : ''}
      <p style="margin:0 0 4px;font-size:13px;color:#555;">📅 공연 시작: ${safeDate}</p>
      ${safeVenue ? `<p style="margin:0;font-size:13px;color:#555;">📍 ${safeVenue}</p>` : ''}
    </div>

    <div style="text-align:center;margin-bottom:32px;">
      <a href="${siteUrl}/productions/${safeSlug}"
        style="display:inline-block;background:#2e7d32;color:#fff;text-decoration:none;padding:13px 28px;border-radius:10px;font-size:14px;font-weight:700;">
        공연 정보 보기 →
      </a>
    </div>
  `, unsubscribeUrl)
}
