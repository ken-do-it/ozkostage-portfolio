import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import SupportCard from '@/components/SupportCard'

export const metadata: Metadata = {
  title: '소개 | About — OzKoStage',
  description:
    'OzKoStage는 호주 한인 공연예술 플랫폼입니다. 공연, 오디션, 공연단체, 아티스트 정보를 한곳에 모아 무대와 사람을 잇습니다. OzKoStage connects Korean performing arts across Australia — productions, auditions, organizations and artists in one place.',
  alternates: { canonical: '/about' },
}

const ko = {
  title: 'OzKoStage 소개',
  intro:
    'OzKoStage(오즈코스테이지)는 호주에서 활동하는 한인 공연예술인과 관객을 잇는 플랫폼입니다. 연극, 뮤지컬, 무용, 국악, 음악, 퍼포먼스를 만드는 공연예술 단체와 창작팀의 소식, 오디션, 아티스트 프로필을 한곳에서 쉽게 찾을 수 있도록 만들었습니다.',
  sections: [
    {
      heading: '왜 만들었나요',
      body: `호주 한인 공연예술계의 소식은 그동안 개별 단체의 SNS, 단체 채팅방, 지인 소개 등 여러 곳에 흩어져 있었습니다. 공연을 보고 싶어도 언제 어디서 무엇이 열리는지 알기 어려웠고, 무대에 서고 싶은 사람은 오디션과 참여 기회를 놓치기 일쑤였습니다.

OzKoStage는 이 정보를 한곳에 모읍니다. 관객에게는 놓치지 않는 공연 캘린더를, 아티스트와 스태프에게는 열려 있는 오디션과 단체 정보를, 공연예술 단체와 창작팀에는 공연과 참여자를 알릴 수 있는 무대를 제공합니다.`
    },
    {
      heading: '무엇을 할 수 있나요',
      body: `• 공연 — 진행 중이거나 예정된 한인 공연예술 단체의 공연 정보와 예매 안내를 확인할 수 있습니다.
• 오디션 — 배우·스태프 모집 공고를 보고 온라인으로 바로 지원할 수 있습니다.
• 공연단체 & 아티스트 — 호주에서 활동하는 공연예술 단체, 창작팀과 아티스트의 프로필을 둘러볼 수 있습니다.
• 캘린더 — 공연 일정을 달력으로 한눈에 볼 수 있습니다.
• 커뮤니티 — 공연 후기, 공연예술 이야기, 질문을 자유롭게 나눌 수 있습니다.

모든 기능은 무료로 제공됩니다.`
    },
    {
      heading: '운영 원칙',
      body: `• 정확한 정보 — 공연·오디션 정보는 해당 공연단체가 직접 등록하고 관리합니다. 허위·과장 공고가 발견되면 신고를 받아 즉시 검토합니다.
• 커뮤니티 우선 — OzKoStage는 특정 단체에 속하지 않는 중립적인 플랫폼으로, 호주 한인 공연예술 커뮤니티 전체의 성장을 목표로 합니다.
• 개인정보 보호 — 프로필 공개 여부는 이용자가 직접 선택하며, 자세한 내용은 개인정보처리방침에서 확인할 수 있습니다.`
    },
    {
      heading: '함께하기',
      body: `공연예술 단체나 창작팀을 운영하고 계신가요? 문의하기를 통해 단체 등록을 요청하시면 공연, 오디션, 이벤트를 직접 등록할 수 있는 권한을 드립니다.

배우, 연출, 스태프로 활동 중이신가요? 회원가입 후 아티스트 프로필을 만들어 자신을 알려보세요.

서비스에 대한 제안이나 문의는 언제든 환영합니다.
• 이메일: admin@ozkostage.com`
    },
  ],
  contactCta: '문의하기',
  homeCta: '홈으로',
}

const en = {
  title: 'About OzKoStage',
  intro:
    'OzKoStage connects Korean performing artists and audiences across Australia. It brings together productions, auditions, events, performing arts organizations, creative groups, and artist profiles in one accessible place.',
  sections: [
    {
      heading: 'Why we built it',
      body: `News from the Korean-Australian performing arts scene has long been scattered across individual organizations' social media, group chats, and word of mouth. Audiences struggled to discover what was on, while artists and crew often missed auditions and opportunities.

OzKoStage gathers this information in one place: a performance calendar for audiences, open calls and organization profiles for artists and crew, and a stage for performing arts organizations and creative groups to promote their work.`
    },
    {
      heading: 'What you can do here',
      body: `• Productions — Browse current and upcoming Korean-Australian theatre, musical, dance, music, and performance works, with ticketing details.
• Auditions — View casting and crew calls and apply online.
• Organizations & Artists — Explore performing arts organizations, creative groups, and artist profiles across Australia.
• Calendar — See all performance dates at a glance.
• Community — Share reviews, performing arts stories, and questions.

All features are free to use.`
    },
    {
      heading: 'How we run the service',
      body: `• Accurate information — Production and audition listings are registered and managed directly by participating organizations. Reported false or misleading listings are reviewed immediately.
• Community first — OzKoStage is a neutral platform that belongs to no single organization; its goal is the growth of the Korean-Australian performing arts community.
• Privacy — Users choose whether their artist profile is public. See our Privacy Policy for details.`
    },
    {
      heading: 'Get involved',
      body: `Running a performing arts organization or creative group? Request organization registration through the contact page to publish productions, auditions, and events.

An actor, director, or crew member? Sign up and create an artist profile to introduce yourself.

Suggestions and enquiries are always welcome.
• Email: admin@ozkostage.com`
    },
  ],
  contactCta: 'Contact Us',
  homeCta: 'Back to Home',
}

export default async function AboutPage() {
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
          <h1 className="text-3xl font-bold mb-4" style={{ color: colors.black }}>
            🎭 {t.title}
          </h1>
          <p className="text-base leading-relaxed" style={{ color: colors.blackLight }}>
            {t.intro}
          </p>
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

        <div className="mt-12">
          <SupportCard />
        </div>

        <div className="mt-12">
          <Link href="/contact"
            className="inline-block rounded-full px-6 py-3 text-sm font-semibold text-white hover:opacity-90 transition"
            style={{ backgroundColor: colors.green }}>
            {t.contactCta} →
          </Link>
        </div>

        <div className="mt-16 pt-8 flex gap-6 text-sm" style={{ borderTop: `1px solid ${colors.border}` }}>
          <Link href="/privacy" className="hover:opacity-70 transition" style={{ color: colors.blackLight }}>
            {locale === 'ko' ? '개인정보처리방침' : 'Privacy Policy'}
          </Link>
          <Link href="/terms" className="hover:opacity-70 transition" style={{ color: colors.blackLight }}>
            {locale === 'ko' ? '이용약관' : 'Terms of Service'}
          </Link>
          <Link href="/" className="hover:opacity-70 transition" style={{ color: colors.blackLight }}>
            {t.homeCta}
          </Link>
        </div>
      </div>
    </div>
  )
}
