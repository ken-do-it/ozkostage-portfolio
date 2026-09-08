import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import Link from 'next/link'
import { colors } from '@/lib/colors'

export const metadata: Metadata = {
  title: '이용약관 | Terms of Service — OzKoStage',
  description: 'OzKoStage 이용약관 / OzKoStage Terms of Service',
}

const ko = {
  title: '이용약관',
  updated: '최종 업데이트: 2025년 1월 1일',
  sections: [
    {
      heading: '제1조 (목적)',
      body: `본 약관은 OzKoStage(이하 "서비스")가 제공하는 호주 한인 공연예술 정보 플랫폼 서비스의 이용 조건 및 절차, 이용자와 서비스 운영자 간의 권리·의무·책임사항을 규정함을 목적으로 합니다.`
    },
    {
      heading: '제2조 (서비스 제공)',
      body: `서비스는 다음과 같은 기능을 제공합니다.

• 공연 정보 열람 및 북마크
• 오디션 공고 열람 및 지원
• 아티스트 프로필 등록 및 열람
• 공연예술 단체 정보 등록 및 관리
• 커뮤니티 게시판 이용
• 이벤트 정보 열람

서비스는 운영상·기술상 필요에 따라 사전 통보 후 서비스 내용을 변경하거나 일시 중단할 수 있습니다.`
    },
    {
      heading: '제3조 (회원가입 및 자격)',
      body: `• 회원가입은 이메일 인증을 통해 이루어집니다.
• 만 14세 미만은 가입할 수 없습니다.
• 타인의 정보를 도용하거나 허위 정보로 가입한 경우 서비스 이용이 제한될 수 있습니다.
• 1인 1계정 원칙을 적용합니다.`
    },
    {
      heading: '제4조 (이용자의 의무)',
      body: `이용자는 다음 행위를 하여서는 안 됩니다.

• 타인의 계정 도용 또는 허위 정보 기재
• 서비스 운영을 방해하는 행위
• 음란물, 혐오 표현, 불법 콘텐츠 게시
• 상업적 목적의 무단 광고·스팸 게시
• 저작권 등 타인의 지적재산권 침해
• 서비스 크롤링, 스크래핑 등 자동화 수집`
    },
    {
      heading: '제5조 (콘텐츠 및 지식재산권)',
      body: `• 이용자가 직접 작성한 게시물의 저작권은 해당 이용자에게 있습니다.
• 이용자는 게시물 등록 시 서비스가 해당 콘텐츠를 서비스 운영 목적으로 사용할 수 있도록 비독점적 라이선스를 부여합니다.
• 서비스의 로고, 디자인, 코드 등에 대한 권리는 서비스 운영자에게 있습니다.`
    },
    {
      heading: '제6조 (단체 관리자)',
      body: `단체 관리자(company_admin) 권한을 부여받은 이용자는 다음 사항을 준수해야 합니다.

• 등록하는 공연, 오디션, 이벤트 정보는 사실에 기반해야 합니다.
• 허위 오디션 공고 등재 시 즉시 권한이 회수됩니다.
• 단체 정보는 실제 활동 중인 공연예술 단체 또는 창작팀에 한해 등록 가능합니다.`
    },
    {
      heading: '제7조 (서비스 이용 제한)',
      body: `서비스는 이용자가 본 약관을 위반하거나 서비스의 정상적인 운영을 방해하는 경우 경고, 일시 정지, 영구 탈퇴 등의 조치를 취할 수 있습니다.`
    },
    {
      heading: '제8조 (면책조항)',
      body: `• 서비스는 이용자가 게시한 콘텐츠의 정확성, 완전성에 대해 책임을 지지 않습니다.
• 천재지변, 서비스 장애 등 불가항력으로 인한 서비스 중단에 대해 책임을 지지 않습니다.
• 이용자 간 거래 또는 분쟁에 서비스는 개입하지 않습니다.`
    },
    {
      heading: '제9조 (서비스 운영 및 수익)',
      body: `서비스는 지속적인 운영을 위해 다음과 같은 방법으로 수익을 창출할 수 있습니다.

• 광고: 서비스 내 제3자 광고가 표시될 수 있습니다.
• 유료 구독: 공연단체 또는 이용자 대상 프리미엄 기능이 유료로 제공될 수 있습니다.
• 프리미엄 노출: 공연, 오디션, 공연단체 정보의 상단 노출 등 유료 서비스가 제공될 수 있습니다.

유료 서비스 도입 시 요금, 결제 방법, 환불 정책을 서비스 내 공지 또는 이메일을 통해 사전 안내합니다.
서비스 이용을 통해 발생하는 수익은 서비스 운영자에게 귀속됩니다.`
    },
    {
      heading: '제10조 (준거법 및 관할)',
      body: `본 약관은 대한민국 법률을 준거법으로 하며, 분쟁 발생 시 운영자 소재지를 관할하는 대한민국 법원을 제1심 법원으로 합니다.`
    },
    {
      heading: '제11조 (약관 변경)',
      body: `본 약관은 서비스 정책 변경에 따라 수정될 수 있으며, 변경 사항은 서비스 내 공지를 통해 7일 전 사전 안내합니다. 변경 후 계속 서비스를 이용하면 변경된 약관에 동의한 것으로 간주합니다.`
    },
  ]
}

const en = {
  title: 'Terms of Service',
  updated: 'Last updated: 1 January 2025',
  sections: [
    {
      heading: 'Article 1 — Purpose',
      body: `These Terms of Service ("Terms") govern the conditions, procedures, and rights and obligations between users and the operator of OzKoStage ("Service"), a platform providing Korean performing arts information in Australia.`
    },
    {
      heading: 'Article 2 — Services Provided',
      body: `The Service provides the following features.

• Browse and bookmark productions
• View audition listings and submit applications
• Register and view artist profiles
• Register and manage performing arts organization information
• Access community boards
• View event information

The Service may modify or temporarily suspend its content with prior notice as operationally or technically required.`
    },
    {
      heading: 'Article 3 — Membership',
      body: `• Membership is established through email verification.
• Users must be at least 14 years of age.
• Accounts created using another person's information or false details may be restricted.
• One account per person applies.`
    },
    {
      heading: 'Article 4 — User Obligations',
      body: `Users must not engage in the following activities.

• Impersonating others or providing false information
• Interfering with the operation of the Service
• Posting obscene material, hate speech, or illegal content
• Posting unsolicited commercial advertisements or spam
• Infringing on others' intellectual property rights
• Automated scraping or data collection`
    },
    {
      heading: 'Article 5 — Content & Intellectual Property',
      body: `• Copyright of content posted by users belongs to the respective user.
• By posting content, users grant the Service a non-exclusive license to use that content for service operation purposes.
• Rights to the Service's logo, design, and code belong to the Service operator.`
    },
    {
      heading: 'Article 6 — Organization Administrators',
      body: `Users granted company_admin privileges must comply with the following.

• All productions, auditions, and events registered must be factually accurate.
• Privileges will be immediately revoked for false audition listings.
• Organization profiles may only be registered by active performing arts organizations or creative groups.`
    },
    {
      heading: 'Article 7 — Service Restrictions',
      body: `The Service may issue warnings, temporary suspensions, or permanent bans if a user violates these Terms or disrupts normal service operations.`
    },
    {
      heading: 'Article 8 — Disclaimer',
      body: `• The Service is not responsible for the accuracy or completeness of user-generated content.
• The Service is not liable for service interruptions caused by force majeure, including natural disasters or technical failures.
• The Service does not intervene in transactions or disputes between users.`
    },
    {
      heading: 'Article 9 — Service Operations & Revenue',
      body: `The Service may generate revenue through the following means to sustain its operation.

• Advertising: Third-party advertisements may be displayed within the Service.
• Paid Subscriptions: Premium features may be offered to performing arts organizations or users on a paid basis.
• Premium Placement: Paid options such as featured listings for productions, auditions, or organizations may be available.

When paid services are introduced, pricing, payment methods, and refund policies will be announced in advance via the Service or by email.
Revenue generated through the Service belongs to the Service operator.`
    },
    {
      heading: 'Article 10 — Governing Law & Jurisdiction',
      body: `These Terms are governed by the laws of the Republic of Korea. Any disputes shall be subject to the jurisdiction of the Korean court having authority over the operator's place of residence as the court of first instance.`
    },
    {
      heading: 'Article 11 — Changes to Terms',
      body: `These Terms may be amended in accordance with changes in service policy. Changes will be announced within the Service at least 7 days in advance. Continued use of the Service after changes constitutes acceptance of the updated Terms.`
    },
  ]
}

export default async function TermsPage() {
  const locale = await getLocale()
  const t = locale === 'ko' ? ko : en

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-3xl mx-auto px-4 py-16">

        {/* 헤더 */}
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

        {/* 구분선 */}
        <div className="h-px mb-10" style={{ backgroundColor: colors.border }} />

        {/* 본문 */}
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

        {/* 하단 링크 */}
        <div className="mt-16 pt-8 flex gap-6 text-sm" style={{ borderTop: `1px solid ${colors.border}` }}>
          <Link href="/privacy" className="hover:opacity-70 transition"
            style={{ color: colors.blackLight }}>
            {locale === 'ko' ? '개인정보처리방침' : 'Privacy Policy'}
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
