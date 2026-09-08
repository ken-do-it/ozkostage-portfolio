/**
 * [지역 상세 페이지] - /locations/[slug]
 */
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import CompanyCard from '@/components/cards/CompanyCard'
import ProductionCard from '@/components/cards/ProductionCard'
import AuditionCard from '@/components/cards/AuditionCard'
import { sydneyDateString } from '@/lib/date'
import { getLocale } from 'next-intl/server'
import type { Metadata } from 'next'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('cities')
    .select('name')
    .eq('slug', slug)
    .maybeSingle()

  if (!data) return { title: '지역 | OzKoStage' }
  const title = `${data.name} 공연·공연단체 | OzKoStage`
  const description = `${data.name}에서 열리는 한인 공연예술, 오디션, 공연단체 정보를 확인하세요.`
  return {
    title,
    description,
    alternates: { canonical: `/locations/${slug}` },
    openGraph: { title, description, type: 'website' },
  }
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const today = sydneyDateString()
  const { slug } = await params
  const supabase = await createClient()

  const locale = await getLocale()
  // 도시 정보 조회
  const { data: city } = await supabase
    .from('cities')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!city) notFound()

  // 해당 도시의 극단
  const { data: companies } = await supabase
    .from('companies')
    .select('id, name, slug, logo_url, city, description, founded_year, website_url, instagram_url')
    .ilike('city', city.name)
    .eq('is_active', true)

  const companyIds = (companies ?? []).map((c) => c.id)

  // 해당 극단들의 공연 (upcoming/ongoing)
  const { data: productionsRaw } = companyIds.length > 0
    ? await supabase
        .from('productions')
        .select('id, title, slug, poster_url, status, performance_start, performance_end, venue, ticket_price, early_bird_price, early_bird_deadline, company_id')
        .in('company_id', companyIds)
        .eq('is_published', true)
        .in('status', ['upcoming', 'ongoing'])
        .order('performance_start', { ascending: true })
        .limit(8)
    : { data: null }

  // 해당 극단들의 오픈 오디션
  const { data: auditions } = companyIds.length > 0
    ? await supabase
        .from('auditions')
        .select('id, title, type, deadline, description, company_id, companies ( name )')
        .in('company_id', companyIds)
        .eq('status', 'open')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
        .limit(6)
    : { data: null }

  // 공연에 극단명 붙이기
  const companyMap = Object.fromEntries((companies ?? []).map((c) => [c.id, c.name]))

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-6xl mx-auto px-4 py-12">

        {/* 헤더 */}
        <div className="mb-10">
          <Link href="/locations"
            className="text-sm hover:opacity-70 transition mb-4 inline-flex items-center gap-1"
            style={{ color: colors.green }}>
            ← 지역 목록으로
          </Link>
          <div className="flex items-center gap-3 mt-4">
            <span className="text-4xl">📍</span>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: colors.black }}>{city.name}</h1>
              {city.state && (
                <p className="text-sm mt-1" style={{ color: colors.blackLight }}>{city.state} · 호주</p>
              )}
            </div>
          </div>
        </div>

        {/* 극단 섹션 */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold" style={{ color: colors.black }}>
              {locale === 'ko' ? '공연예술 단체' : 'Performing Arts Organizations'}{' '}
              <span style={{ color: colors.green }}>{(companies ?? []).length}</span>
            </h2>
            <Link href="/companies" className="text-sm hover:opacity-70" style={{ color: colors.green }}>
              전체보기 →
            </Link>
          </div>
          {companies && companies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {companies.map((company) => (
                <CompanyCard key={company.id} {...company} />
              ))}
            </div>
          ) : (
            <div className="py-10 text-center rounded-xl border-2 text-sm"
              style={{ borderColor: colors.border, color: colors.blackLight }}>
              {locale === 'ko' ? '등록된 공연단체가 없습니다' : 'No performing arts organizations listed'}
            </div>
          )}
        </section>

        {/* 구분선 */}
        <div className="h-px mb-12" style={{ backgroundColor: colors.border }}></div>

        {/* 공연 섹션 */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold" style={{ color: colors.black }}>진행 중 / 예정 공연</h2>
            <Link href="/productions" className="text-sm hover:opacity-70" style={{ color: colors.green }}>
              전체보기 →
            </Link>
          </div>
          {productionsRaw && productionsRaw.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {productionsRaw.map((p) => (
                <ProductionCard
                  key={p.id}
                  {...p}
                  companyName={companyMap[p.company_id]}
                  locale={locale}
                />
              ))}
            </div>
          ) : (
            <div className="py-10 text-center rounded-xl border-2 text-sm"
              style={{ borderColor: colors.border, color: colors.blackLight }}>
              진행 중인 공연이 없습니다
            </div>
          )}
        </section>

        {/* 구분선 */}
        <div className="h-px mb-12" style={{ backgroundColor: colors.border }}></div>

        {/* 오디션 섹션 */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold" style={{ color: colors.black }}>모집 공고</h2>
            <Link href="/auditions" className="text-sm hover:opacity-70" style={{ color: colors.green }}>
              전체보기 →
            </Link>
          </div>
          {auditions && auditions.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {auditions.map((a) => {
                const company = a.companies as unknown as { name: string } | null
                return (
                  <AuditionCard key={a.id} {...a} companyName={company?.name} today={today} locale={locale} />
                )
              })}
            </div>
          ) : (
            <div className="py-10 text-center rounded-xl border-2 text-sm"
              style={{ borderColor: colors.border, color: colors.blackLight }}>
              모집 중인 오디션이 없습니다
            </div>
          )}
        </section>

      </div>
    </div>
  )
}
