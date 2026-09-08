'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import type { HomePageData, HomeMessages } from '@/components/HomeClient'
import CoverFlowApple from '@/components/CoverFlowApple'
import ProductionMetaItem from '@/components/ProductionMetaItem'
import { formatDate } from '@/lib/date'
import { useLocale } from 'next-intl'
import SupportCard from '@/components/SupportCard'
import CommunityMarquee from '@/components/CommunityMarquee'

// ── 팔레트 (E 버전과 동일) ────────────────────────────
const a = {
  black:    '#000000',
  darkCard: '#1d1d1f',
  darkSurf: '#2a2a2d',
  lightBg:  '#f5f5f7',
  white:    '#ffffff',
  textDark:   '#1d1d1f',
  textLight:  '#f5f5f7',
  mutedDark:  '#6e6e73',
  mutedLight: '#a1a1a6',
  blue:      '#0071e3',
  blueDark:  '#2997ff',
  shadow: '0 3px 30px 0 rgba(0,0,0,0.22)',
  green:  '#4A9B6F',
  navy:   '#1A5276',
  gold:   '#ff9f0a',
}

const SF = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif'

function SectionLabel({ children, dark = false }: { children: string; dark?: boolean }) {
  return (
    <p className="text-sm font-semibold mb-2"
      style={{ color: dark ? a.blueDark : a.blue, fontFamily: SF, letterSpacing: '0.02em' }}>
      {children}
    </p>
  )
}

function PillBtn({ href, children, primary = false, dark = false }: {
  href: string; children: React.ReactNode; primary?: boolean; dark?: boolean
}) {
  const base: React.CSSProperties = {
    fontFamily: SF,
    fontSize: '17px',
    fontWeight: 400,
    borderRadius: '980px',
    padding: '8px 22px',
    letterSpacing: '-0.02em',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'opacity 0.2s',
    textDecoration: 'none',
  }
  if (primary) return (
    <Link href={href} style={{ ...base, backgroundColor: a.blue, color: a.white }} className="hover:opacity-85">
      {children}
    </Link>
  )
  return (
    <Link href={href}
      style={{ ...base, backgroundColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)', color: dark ? a.textLight : a.textDark }}
      className="hover:opacity-75">
      {children}
    </Link>
  )
}

/**
 * 얼리버드 할인이 아직 유효한지 판단한다.
 * ProductionCard·공연 상세와 동일한 규칙: 마감일이 없으면 할인으로 보지 않는다.
 * today는 서버에서 계산한 시드니 기준 날짜(YYYY-MM-DD)다.
 */
function isEarlyBirdActive(
  prod: { early_bird_price: string | null; early_bird_deadline: string | null },
  today: string,
) {
  if (!prod.early_bird_price || !prod.early_bird_deadline) return false
  return prod.early_bird_deadline.slice(0, 10) >= today
}

/** today(YYYY-MM-DD) 기준으로 마감까지 남은 일수. 렌더 중 Date.now()를 쓰지 않기 위해 문자열 날짜만 사용한다 */
function daysUntil(deadline: string, today: string) {
  const end = Date.parse(`${deadline.slice(0, 10)}T00:00:00Z`)
  const start = Date.parse(`${today}T00:00:00Z`)
  return Math.round((end - start) / 86400000)
}

// ── 메인 ─────────────────────────────────────────────
type Props = { data: HomePageData; messages: HomeMessages }

export default function HomeVariantF({ data, messages: m }: Props) {
  const { productions, pastProductions, auditions, companies, communityPosts, today } = data
  const locale = useLocale()
  const [activeProductionIdx, setActiveProductionIdx] = useState(0)

  // 오디션/극단 섹션: 현재 공연 있으면 흰 배경, 없으면 검정 배경
  const hasCurrent = productions.length > 0
  const audBg          = hasCurrent ? a.lightBg              : a.darkCard
  const audText        = hasCurrent ? a.textDark             : a.textLight
  const audMuted       = hasCurrent ? a.mutedDark            : a.mutedLight
  const audLink        = hasCurrent ? a.blue                 : a.blueDark
  const audBorderStrong = hasCurrent ? 'rgba(0,0,0,0.1)'    : 'rgba(255,255,255,0.1)'
  const audBorderSoft  = hasCurrent ? 'rgba(0,0,0,0.08)'    : 'rgba(255,255,255,0.08)'
  const audTagBg       = hasCurrent ? 'rgba(0,113,227,0.12)' : 'rgba(0,113,227,0.18)'
  const audLogoBg      = hasCurrent ? '#e0e0e5'              : '#3a3a3d'

  return (
    <div style={{ fontFamily: SF, overflowX: 'clip' }}>

      {/* ── 1. 히어로 (검정) ────────────────────────── */}
      <section style={{ backgroundColor: a.black }} className="text-center px-4 pt-10 pb-12 md:pt-12 md:pb-14">
        <div className="max-w-3xl mx-auto">
          <p className="text-sm font-semibold mb-2"
            style={{ color: a.blueDark, letterSpacing: '0.04em' }}>
            Korean Theatre · Sydney
          </p>
          <h1 style={{
            fontSize: 'clamp(2.4rem, 6vw, 48px)',
            fontWeight: 600,
            lineHeight: 1.07,
            letterSpacing: '-0.028em',
            color: a.textLight,
          }}>
            {m.titleLine1 || m.titleHighlight}
          </h1>
          {m.titleLine2 && (
            <h1 style={{
              fontSize: 'clamp(2.4rem, 6vw, 48px)',
              fontWeight: 600,
              lineHeight: 1.07,
              letterSpacing: '-0.028em',
              color: a.blueDark,
            }}>
              {m.titleLine2}
            </h1>
          )}
          <p className="mt-4 mb-6 text-base md:text-lg leading-relaxed mx-auto max-w-xl"
            style={{ color: a.mutedLight, fontWeight: 400, lineHeight: 1.47, letterSpacing: '-0.01em', wordBreak: 'keep-all' }}>
            {m.subtitle}
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <PillBtn href="/productions" primary>{m.btnProductions} →</PillBtn>
            <PillBtn href="/auditions" dark>{m.btnAuditions} →</PillBtn>
          </div>
        </div>
      </section>

      {/* ── 2. 현재 공연 (Apple Cover Flow) ─────────────── */}
      {productions.length > 0 && (
        <section style={{ backgroundColor: a.lightBg }} className="px-4 py-16">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-end justify-between mb-8">
              <div>
                <SectionLabel>{m.productionsTitle}</SectionLabel>
                <h2 style={{
                  fontSize: 'clamp(1.8rem, 4vw, 40px)',
                  fontWeight: 600,
                  lineHeight: 1.10,
                  letterSpacing: '-0.022em',
                  color: a.textDark,
                }}>
                  {m.productionsSubtitle}
                </h2>
              </div>
              <Link href="/productions"
                className="text-sm font-medium hover:opacity-60 transition whitespace-nowrap shrink-0"
                style={{ color: a.blue, letterSpacing: '-0.01em' }}>
                {m.viewAll} →
              </Link>
            </div>
            <CoverFlowApple
              items={productions.map(p => ({
                id: p.id,
                image: p.poster_url,
                title: p.title,
                slug: p.slug,
              }))}
              itemWidth={320}
              itemHeight={427}
              centerGap={210}
              stackSpacing={65}
              rotation={50}
              reflection={false}
              dark={false}
              label="현재 공연"
              autoPlayInterval={5000}
              onActiveChange={setActiveProductionIdx}
            />

            {/* 공연 정보 패널 — 선택된 공연 정보 표시 */}
            {(() => {
              const prod = productions[activeProductionIdx]
              if (!prod) return null
              const earlyBird = isEarlyBirdActive(prod, today)
              const dateStr = prod.performance_start
                ? (() => {
                    const start = formatDate(prod.performance_start, locale)
                    if (!prod.performance_end) return start
                    const end = formatDate(prod.performance_end, locale, { month: 'numeric', day: 'numeric' })
                    return `${start} ~ ${end}`
                  })()
                : null
              return (
                <div className="text-center mt-3 pb-2">
                  {/* 상태/얼리버드 배지 */}
                  <div className="flex justify-center gap-1 mb-2">
                    {earlyBird ? (
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold"
                        style={{ backgroundColor: a.gold, color: a.black }}>
                        얼리버드 할인
                      </span>
                    ) : (
                      <span className="text-xs px-2.5 py-0.5 rounded-full text-white font-semibold"
                        style={{
                          backgroundColor:
                            prod.status === 'ongoing'  ? a.green :
                            prod.status === 'upcoming' ? a.navy  : 'rgba(100,100,100,0.8)',
                        }}>
                        {prod.status === 'ongoing' ? '공연중' : prod.status === 'upcoming' ? '공연 예정' : '공연 종료'}
                      </span>
                    )}
                  </div>
                  {/* 극단명 */}
                  {prod.companyName && (
                    <ProductionMetaItem icon="company" className="justify-center text-sm" color={a.mutedDark}>
                      <p style={{ fontFamily: SF }}>{prod.companyName}</p>
                    </ProductionMetaItem>
                  )}
                  {/* 공연장 */}
                  {prod.venue && (
                    <ProductionMetaItem icon="venue" className="mt-0.5 justify-center text-sm" color={a.mutedDark}>
                      <p style={{ fontFamily: SF }}>{prod.venue}</p>
                    </ProductionMetaItem>
                  )}
                  {/* 날짜 */}
                  {dateStr && (
                    <ProductionMetaItem icon="date" className="mt-0.5 justify-center text-sm" color={a.mutedDark}>
                      <p style={{ fontFamily: SF }}>{dateStr}</p>
                    </ProductionMetaItem>
                  )}
                  {/* 가격 */}
                  {(earlyBird || prod.ticket_price) && (
                    <ProductionMetaItem icon="price" className="mt-2 justify-center text-base font-bold" color={a.green}>
                      <p style={{ fontFamily: SF }}>
                      {earlyBird ? (
                        <>
                          <span style={{ color: a.green }}>AU${prod.early_bird_price}</span>
                          {prod.ticket_price && prod.ticket_price !== prod.early_bird_price && (
                            <span className="ml-1.5 line-through font-normal text-sm" style={{ color: a.mutedDark }}>
                              AU${prod.ticket_price}
                            </span>
                          )}
                        </>
                      ) : (
                        <span style={{ color: a.green }}>AU${prod.ticket_price}</span>
                      )}
                      </p>
                    </ProductionMetaItem>
                  )}
                </div>
              )
            })()}
          </div>
        </section>
      )}

      {/* ── 3. 지난 공연 (Apple Cover Flow) ─────────────── */}
      {pastProductions.length > 0 && (
        <section style={{ backgroundColor: a.black }} className="px-4 pt-10 pb-6">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-semibold" style={{ color: a.mutedLight, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  Past Productions
                </p>
                <p className="text-base font-semibold mt-0.5" style={{ color: a.textLight, letterSpacing: '-0.01em' }}>
                  지난 공연
                </p>
              </div>
              <Link href="/productions?status=completed"
                className="text-sm font-medium hover:opacity-60 transition whitespace-nowrap"
                style={{ color: a.blueDark }}>
                전체보기 →
              </Link>
            </div>
            <CoverFlowApple
              items={pastProductions.map(p => ({
                id: p.id,
                image: p.poster_url,
                title: p.title,
                slug: p.slug,
              }))}
              itemWidth={210}
              itemHeight={280}
              centerGap={148}
              stackSpacing={56}
              rotation={50}
              label="지난 공연"
              autoPlayInterval={5000}
            />
          </div>
        </section>
      )}

      {/* ── 4+5. 오디션 + 극단 (2단 나란히) ─────────── */}
      <section style={{ backgroundColor: audBg }} className="px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1px_300px] gap-8 lg:gap-12">

            {/* 오디션 */}
            <div>
              <div className="flex items-end justify-between mb-6">
                <div>
                  <SectionLabel dark={!hasCurrent}>{m.auditionsTitle}</SectionLabel>
                  <h2 style={{
                    fontSize: 'clamp(1.4rem, 3vw, 28px)',
                    fontWeight: 600,
                    lineHeight: 1.15,
                    letterSpacing: '-0.022em',
                    color: audText,
                  }}>
                    {m.auditionsSubtitle}
                  </h2>
                </div>
                <Link href="/auditions"
                  className="text-sm font-medium hover:opacity-60 transition whitespace-nowrap shrink-0"
                  style={{ color: audLink }}>
                  {m.viewAll} →
                </Link>
              </div>

              {auditions.length > 0 ? (
                <div style={{ borderTop: `1px solid ${audBorderStrong}` }}>
                  {auditions.slice(0, 6).map((aud, i, arr) => {
                    const daysLeft = aud.deadline ? daysUntil(aud.deadline, today) : null
                    const urgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7
                    return (
                      <Link key={aud.id} href={`/auditions/${aud.id}`}
                        className="group flex items-center gap-4 py-4 transition hover:opacity-70"
                        style={{
                          borderBottom: i < arr.length - 1 ? `1px solid ${audBorderSoft}` : 'none',
                        }}>
                        {/* 타입 태그 */}
                        <span className="flex-shrink-0 text-xs font-bold px-2 py-0.5"
                          style={{
                            backgroundColor: audTagBg,
                            color: audLink,
                            borderRadius: '4px',
                            minWidth: '40px',
                            textAlign: 'center',
                          }}>
                          {aud.type}
                        </span>

                        {/* 제목 + 극단 */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold leading-snug line-clamp-1"
                            style={{ color: audText, letterSpacing: '-0.01em' }}>
                            {aud.title}
                          </p>
                          {aud.companyName && (
                            <p className="text-xs mt-0.5 truncate" style={{ color: audMuted }}>
                              {aud.companyName}
                            </p>
                          )}
                        </div>

                        {/* 마감일 */}
                        {aud.deadline && (
                          <p className="flex-shrink-0 text-xs font-medium"
                            style={{ color: urgent ? '#ff6b6b' : audMuted }}>
                            {formatDate(aud.deadline, locale, { month: 'short', day: 'numeric' })}
                            {urgent && daysLeft !== null && ` D-${daysLeft}`}
                          </p>
                        )}
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <p className="py-10 text-sm" style={{ color: audMuted }}>{m.noAuditions}</p>
              )}
            </div>

            {/* 수직 구분선 (데스크탑만) */}
            <div className="hidden lg:block self-stretch"
              style={{ backgroundColor: audBorderStrong }} />

            {/* 극단 */}
            <div>
              <div className="flex items-end justify-between mb-6">
                <div>
                  <SectionLabel dark={!hasCurrent}>{m.companiesTitle}</SectionLabel>
                  <h2 style={{
                    fontSize: 'clamp(1.4rem, 3vw, 28px)',
                    fontWeight: 600,
                    lineHeight: 1.15,
                    letterSpacing: '-0.022em',
                    color: audText,
                  }}>
                    {m.companiesSubtitle}
                  </h2>
                </div>
              </div>

              {companies.length > 0 ? (
                <div className="space-y-1">
                  {companies.map((co) => (
                    <Link key={co.id} href={`/companies/${co.slug}`}
                      className="group flex items-center gap-3 py-3 transition hover:opacity-70"
                      style={{ borderBottom: `1px solid ${audBorderSoft}` }}>
                      <div className="relative overflow-hidden flex-shrink-0"
                        style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: audLogoBg }}>
                        {co.logo_url ? (
                          <Image src={co.logo_url} alt={co.name} fill unoptimized className="object-cover" sizes="40px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-base">🎭</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold leading-tight truncate"
                          style={{ color: audText, letterSpacing: '-0.01em' }}>
                          {co.name}
                        </p>
                        {co.city && (
                          <p className="text-xs mt-0.5" style={{ color: audMuted }}>{co.city}</p>
                        )}
                      </div>
                      <span className="flex-shrink-0 text-sm transition group-hover:translate-x-0.5"
                        style={{ color: audMuted }}>›</span>
                    </Link>
                  ))}
                  <div className="pt-3">
                    <Link href="/companies"
                      className="text-sm font-medium hover:opacity-60 transition"
                      style={{ color: audLink }}>
                      {m.viewAll} →
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="py-10 text-sm" style={{ color: audMuted }}>{m.noCompanies}</p>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* ── 6. 커뮤니티 최신 글 ───────────────────────── */}
      <section className="py-14 sm:py-16" style={{ backgroundColor: a.white }}>
        <div className="max-w-5xl mx-auto px-4 mb-7 flex items-end justify-between gap-4">
          <div>
            <SectionLabel>{locale === 'ko' ? '커뮤니티' : 'Community'}</SectionLabel>
            <h2 className="font-semibold" style={{
              fontSize: 'clamp(1.6rem, 4vw, 34px)',
              lineHeight: 1.12,
              letterSpacing: '-0.022em',
              color: a.textDark,
            }}>
              {m.communityTitle}
            </h2>
            <p className="text-sm mt-2" style={{ color: a.mutedDark }}>{m.communitySubtitle}</p>
          </div>
          <Link href="/community" className="text-sm font-medium whitespace-nowrap hover:opacity-60 transition"
            style={{ color: a.blue }}>
            {m.communityViewAll} →
          </Link>
        </div>
        {communityPosts.length > 0 ? (
          <CommunityMarquee posts={communityPosts} messages={m} />
        ) : (
          <p className="max-w-5xl mx-auto px-4 py-8 text-sm" style={{ color: a.mutedDark }}>
            {m.communityNoPosts}
          </p>
        )}
      </section>

      {/* ── 7. 자율 후원 안내 ─────────────────────────── */}
      <section className="px-4 py-10 sm:py-12" style={{ backgroundColor: a.lightBg }}>
        <div className="max-w-5xl mx-auto">
          <SupportCard />
        </div>
      </section>
    </div>
  )
}
