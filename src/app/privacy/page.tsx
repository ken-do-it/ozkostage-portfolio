import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import Link from 'next/link'
import { colors } from '@/lib/colors'

export const metadata: Metadata = {
  title: '개인정보처리방침 | Privacy Policy — OzKoStage',
  description: 'OzKoStage 개인정보처리방침 / OzKoStage Privacy Policy',
}

const ko = {
  title: '개인정보처리방침',
  updated: '시행일: 2026년 4월 29일 | 최종 수정: 2026년 8월 25일',
  sections: [
    {
      heading: '1. 수집하는 개인정보',
      body: `OzKoStage(이하 "서비스")는 서비스 제공을 위해 다음과 같은 개인정보를 수집합니다.

• 필수 항목: 이름, 이메일 주소
• 선택 항목: 전화번호, 프로필 사진, 포트폴리오 사진, 전문 분야, 인스타그램 URL, 웹사이트 URL, 자기소개
• 자동 수집: 접속 일시, 서비스 이용 기록, 쿠키

개인정보는 회원가입 시 직접 입력하거나 Google 소셜 로그인을 통해 수집됩니다.`
    },
    {
      heading: '2. 개인정보의 수집 및 이용 목적',
      body: `수집된 개인정보는 다음 목적에 한하여 이용됩니다.

• 회원 식별 및 로그인 서비스 제공
• 오디션 지원, 공연 북마크 등 서비스 기능 제공
• 아티스트 프로필 공개 (이용자가 동의한 경우에 한함)
• 이메일 알림 발송 (이용자가 수신에 동의한 경우에 한함: 오디션 마감, 공연 시작 등)
• 서비스 개선을 위한 통계 분석 (비식별화 처리)`
    },
    {
      heading: '3. 개인정보의 보유 및 이용 기간',
      body: `• 회원 탈퇴 시 즉시 삭제 (단, 관계 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관)
• 이메일 발송 기록: 발송일로부터 1년
• 서비스 이용 기록: 6개월

관련 법령에 따른 보존 기간:
• 전자상거래 등에서의 소비자 보호에 관한 법률: 계약·청약철회 기록 5년
• 통신비밀보호법: 로그인 기록 3개월`
    },
    {
      heading: '4. 개인정보의 제3자 제공 및 국외 이전',
      body: `서비스는 이용자의 동의 없이 개인정보를 제3자에게 제공하지 않습니다. 단, 서비스 운영을 위해 아래 업체에 처리를 위탁하며, 이용자의 개인정보는 미국 소재 서버에 저장됩니다(국외 이전).

• Supabase Inc. (미국): 데이터베이스 저장, 회원 인증 — 회원 탈퇴 시까지 보관
• Resend Inc. (미국): 이메일 발송 — 발송 후 즉시 파기
• Vercel Inc. (미국): 웹 서버 호스팅 — 서비스 이용 기간

이용자는 국외 이전에 동의하지 않을 권리가 있으나, 동의 거부 시 서비스 이용이 불가능합니다.`
    },
    {
      heading: '5. 쿠키(Cookie) 사용',
      body: `서비스는 로그인 세션 유지, 언어 설정 저장, 예매 클릭 중복 방지, 광고 제공을 위해 쿠키를 사용합니다.

• 인증 쿠키 (sb-*): 로그인 세션 유지, HttpOnly 보안 설정 적용
• 언어 쿠키 (NEXT_LOCALE): 언어 설정 저장, 1년 보관
• 통계 쿠키 (ozko_tracking_id): 같은 예매 클릭의 중복 집계 방지, 1년 보관. 원시 IP는 저장하지 않고 되돌릴 수 없는 해시만 사용
• 광고 쿠키 (Google AdSense): 서비스 내 광고 표시를 위해 Google이 쿠키를 사용합니다. Google은 이 쿠키를 통해 이용자의 관심사에 기반한 맞춤 광고를 제공할 수 있습니다.

Google의 광고 쿠키 사용에 관한 자세한 내용은 Google 개인정보처리방침(policies.google.com/privacy)을 참고하시기 바랍니다. Google 광고 설정(adssettings.google.com)에서 맞춤 광고를 비활성화할 수 있습니다.

브라우저 설정을 통해 쿠키 허용 여부를 직접 선택할 수 있으나, 쿠키를 차단할 경우 로그인 등 일부 서비스 이용이 제한될 수 있습니다.`
    },
    {
      heading: '6. 이메일 수신 동의',
      body: `서비스는 회원가입 시 이메일 알림 수신 동의 여부를 선택할 수 있습니다. 동의한 경우에 한하여 오디션 마감, 공연 시작 등 알림 이메일을 발송합니다.

• 수신 거부: 수신된 이메일 하단의 수신거부 링크를 클릭하거나, 대시보드 → 프로필 설정에서 변경 가능
• 수신 거부 후에도 서비스 이용 관련 필수 안내 이메일(비밀번호 재설정 등)은 발송될 수 있습니다.`
    },
    {
      heading: '7. 개인정보의 안전성 확보 조치',
      body: `• 비밀번호 단방향 암호화 저장 (Supabase Auth)
• HTTPS 통신 암호화
• 접근 권한 최소화 (역할 기반 접근 제어)
• 인증 토큰 HttpOnly 쿠키 저장
• 정기적인 보안 점검`
    },
    {
      heading: '8. 이용자의 권리',
      body: `이용자는 언제든지 다음의 권리를 행사할 수 있습니다.

• 개인정보 열람 요청
• 개인정보 정정·삭제 요청
• 서비스 탈퇴 (대시보드 → 프로필 설정에서 직접 처리 가능)
• 이메일 수신 거부 (이메일 하단 수신거부 링크)

위 권리 행사는 아래 개인정보 보호책임자 이메일로 요청하실 수 있으며, 10일 이내에 처리합니다.`
    },
    {
      heading: '9. 개인정보 보호책임자',
      body: `서비스의 개인정보 처리에 관한 업무를 총괄하며, 개인정보와 관련한 이용자의 불만 처리 및 피해 구제를 담당합니다.

• 서비스명: OzKoStage
• 이메일: admin@ozkostage.com

개인정보 침해에 대한 신고 또는 상담이 필요한 경우 아래 기관에 문의하실 수 있습니다.
• 개인정보 침해신고센터: privacy.kisa.or.kr / 국번 없이 118`
    },
    {
      heading: '10. 개인정보처리방침 변경',
      body: `본 방침은 법령, 정책 또는 서비스 변경에 따라 내용이 변경될 수 있으며, 변경 시 서비스 내 공지를 통해 사전 안내합니다. 중요한 변경의 경우 이메일로 사전 안내합니다.`
    },
  ]
}

const en = {
  title: 'Privacy Policy',
  updated: 'Effective: 29 April 2026 | Last updated: 25 August 2026',
  sections: [
    {
      heading: '1. Information We Collect',
      body: `OzKoStage ("Service") collects the following information to provide its services.

• Required: Name, email address
• Optional: Phone number, profile photo, portfolio photos, specialties, Instagram URL, website URL, bio
• Automatically collected: Access time, service usage logs, cookies

Information is collected when you register directly or via Google social login.`
    },
    {
      heading: '2. How We Use Your Information',
      body: `Collected information is used solely for the following purposes.

• Member identification and login service
• Service features such as audition applications and production bookmarks
• Artist profile disclosure (only when the user has consented)
• Email notifications (only when the user has opted in: audition deadlines, production starts, etc.)
• Statistical analysis for service improvement (de-identified)`
    },
    {
      heading: '3. Retention Period',
      body: `• Deleted immediately upon account closure (except where retention is required by law)
• Email delivery records: 1 year from the date of delivery
• Service usage logs: 6 months

Retention periods required by law:
• E-Commerce Consumer Protection Act: contract/withdrawal records for 5 years
• Protection of Communications Secrets Act: login records for 3 months`
    },
    {
      heading: '4. Third-Party Disclosure & International Data Transfer',
      body: `We do not share your personal information with third parties without your consent. However, we entrust processing to the following providers for service operation. Your data is stored on servers located in the United States (international transfer).

• Supabase Inc. (USA): Database storage, authentication — retained until account closure
• Resend Inc. (USA): Email delivery — deleted immediately after delivery
• Vercel Inc. (USA): Web server hosting — retained for service duration

You have the right to refuse international data transfer, but refusal will prevent use of the Service.`
    },
    {
      heading: '5. Cookies',
      body: `The Service uses cookies to maintain login sessions, remember language preferences, prevent duplicate ticket-click counts, and serve advertisements.

• Authentication cookies (sb-*): Login session maintenance, HttpOnly security applied
• Language cookie (NEXT_LOCALE): Language setting storage, retained for 1 year
• Analytics cookie (ozko_tracking_id): Prevents duplicate ticket-click counts, retained for 1 year. Raw IP addresses are not stored; only irreversible hashes are used
• Advertising cookies (Google AdSense): Google uses cookies to display advertisements within the Service. These cookies may be used to show ads based on your interests.

For more information on how Google uses cookies in advertising, please refer to Google's Privacy Policy at policies.google.com/privacy. You may opt out of personalised advertising at adssettings.google.com.

You may control cookie settings through your browser, though blocking cookies may limit features such as login.`
    },
    {
      heading: '6. Email Notification Consent',
      body: `At signup, you may choose whether to receive email notifications. Notification emails (audition deadlines, production starts, etc.) are sent only to users who have opted in.

• Unsubscribe: Click the unsubscribe link at the bottom of any email, or change settings in Dashboard → Profile.
• Essential service emails (e.g., password reset) may still be sent regardless of notification preference.`
    },
    {
      heading: '7. Security',
      body: `• One-way encryption of passwords (via Supabase Auth)
• HTTPS encryption for all communications
• Minimum necessary access permissions (role-based access control)
• Authentication tokens stored in HttpOnly cookies
• Regular security reviews`
    },
    {
      heading: '8. Your Rights',
      body: `You may exercise the following rights at any time.

• Request access to your personal information
• Request correction or deletion of your personal information
• Delete your account (available directly via Dashboard → Profile Settings)
• Unsubscribe from email notifications (via unsubscribe link in emails)

To exercise these rights, contact our Privacy Officer below. Requests will be processed within 10 days.`
    },
    {
      heading: '9. Privacy Officer',
      body: `The following person oversees personal information processing and handles complaints and remedies.

• Service: OzKoStage
• Email: admin@ozkostage.com

For privacy-related complaints or consultations, you may also contact:
• Korea Internet & Security Agency: privacy.kisa.or.kr / 118 (no area code)`
    },
    {
      heading: '10. Changes to This Policy',
      body: `This policy may be updated to reflect changes in law, policy, or service. Changes will be announced in advance through the Service. For significant changes, prior notice will be given by email.`
    },
  ]
}

export default async function PrivacyPage() {
  const locale = await getLocale()
  const t = locale === 'ko' ? ko : en

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-3xl mx-auto px-4 py-16">

        <div className="mb-10">
          <Link href="/" className="text-sm hover:opacity-70 transition mb-6 inline-block"
            style={{ color: colors.blackLight }}>
            ← OzKoStage
          </Link>
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.black }}>
            {t.title}
          </h1>
          <p className="text-sm" style={{ color: colors.blackLight }}>{t.updated}</p>
        </div>

        <div className="h-px mb-10" style={{ backgroundColor: colors.border }} />

        <div className="space-y-10">
          {t.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-lg font-bold mb-3" style={{ color: colors.black }}>
                {s.heading}
              </h2>
              <p className="text-sm leading-relaxed whitespace-pre-line"
                style={{ color: colors.blackLight }}>
                {s.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-16 pt-8 flex gap-6 text-sm" style={{ borderTop: `1px solid ${colors.border}` }}>
          <Link href="/terms" className="hover:opacity-70 transition"
            style={{ color: colors.blackLight }}>
            {locale === 'ko' ? '이용약관' : 'Terms of Service'}
          </Link>
          <Link href="/" className="hover:opacity-70 transition"
            style={{ color: colors.blackLight }}>
            {locale === 'ko' ? '홈으로' : 'Back to Home'}
          </Link>
        </div>
      </div>
    </div>
  )
}
