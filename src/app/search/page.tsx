import { createClient } from '@/lib/supabase/server'
import { colors } from '@/lib/colors'
import { getTranslations, getLocale } from 'next-intl/server'
import ProductionCard from '@/components/cards/ProductionCard'
import AuditionCard from '@/components/cards/AuditionCard'
import CompanyCard from '@/components/cards/CompanyCard'
import Link from 'next/link'
import { sydneyDateString } from '@/lib/date'

type ProductionRow = {
  id: string; title: string; slug: string; status: string
  performance_start: string | null; performance_end: string | null
  venue: string | null; poster_url: string | null
  ticket_price: string | null; early_bird_price: string | null
  early_bird_deadline: string | null; is_published: boolean
  companies: { name: string; slug: string } | null
}
type AuditionRow = {
  id: string; title: string; type: string | null
  deadline: string | null; description: string | null
  companies: { name: string } | null
}
type CompanyRow = {
  id: string; name: string; slug: string; logo_url: string | null
  city: string | null; description: string | null; founded_year: number | null
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>
}) {
  const { q: rawQ, type: rawType } = await searchParams
  const q = (rawQ?.trim() ?? '').replace(/[(),]/g, '').slice(0, 100)
  const type = rawType ?? 'all'
  const t = await getTranslations('nav')
  const today = sydneyDateString()

  const supabase = await createClient()


  const locale = await getLocale()
  let productions: ProductionRow[] = []
  let auditions: AuditionRow[] = []
  let companies: CompanyRow[] = []

  if (q) {
    // 공백으로 단어를 분리해 각 단어를 OR ilike로 검색 — 한국어 다중 키워드 지원
    const terms = q.split(/\s+/).filter(Boolean)
    const prodOr = terms.flatMap(t => [`title.ilike.%${t}%`, `description.ilike.%${t}%`]).join(',')
    const audOr = terms.flatMap(t => [`title.ilike.%${t}%`, `description.ilike.%${t}%`]).join(',')
    const compOr = terms.flatMap(t => [`name.ilike.%${t}%`, `description.ilike.%${t}%`]).join(',')

    const [prodRes, audRes, compRes] = await Promise.all([
      supabase
        .from('productions')
        .select('id, title, slug, status, performance_start, performance_end, venue, poster_url, ticket_price, early_bird_price, early_bird_deadline, is_published, companies(name, slug)')
        .eq('is_published', true)
        .or(prodOr)
        .limit(20),
      supabase
        .from('auditions')
        .select('id, title, type, deadline, description, companies(name)')
        .or(audOr)
        .limit(20),
      supabase
        .from('companies')
        .select('id, name, slug, logo_url, city, description, founded_year')
        // 홈과 같은 이유 — 검색 결과에도 비활성 극단이 그대로 나오고 있었다
        .eq('is_active', true)
        .or(compOr)
        .limit(20),
    ])
    productions = (prodRes.data ?? []) as unknown as ProductionRow[]
    auditions = (audRes.data ?? []) as unknown as AuditionRow[]
    companies = (compRes.data ?? []) as unknown as CompanyRow[]
  }

  const tabs = [
    { key: 'all', label: '전체', count: productions.length + auditions.length + companies.length },
    { key: 'production', label: '공연', count: productions.length },
    { key: 'audition', label: '오디션', count: auditions.length },
    { key: 'company', label: locale === 'ko' ? '공연단체' : 'Organizations', count: companies.length },
  ]

  const showProductions = type === 'all' || type === 'production'
  const showAuditions = type === 'all' || type === 'audition'
  const showCompanies = type === 'all' || type === 'company'
  const totalVisible =
    (showProductions ? productions.length : 0) +
    (showAuditions ? auditions.length : 0) +
    (showCompanies ? companies.length : 0)

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-6xl mx-auto px-4 py-12">

        {/* 검색창 */}
        <form action="/search" className="mb-8">
          <div className="flex gap-3 max-w-xl mx-auto">
            <input
              name="q"
              defaultValue={q}
              placeholder={t('searchPagePlaceholder')}
              className="flex-1 border-2 rounded-xl px-4 py-3 text-sm focus:outline-none"
              style={{ borderColor: colors.green, color: colors.black, backgroundColor: colors.background }}
            />
            <button
              type="submit"
              className="px-5 py-3 rounded-xl text-white text-sm font-bold transition hover:opacity-80"
              style={{ backgroundColor: colors.green }}>
              🔍 검색
            </button>
          </div>
        </form>

        {q ? (
          <>
            {/* 탭 */}
            <div className="flex gap-1 mb-8 border-b-2" style={{ borderColor: colors.border }}>
              {tabs.map(tab => (
                <Link
                  key={tab.key}
                  href={`/search?q=${encodeURIComponent(q)}&type=${tab.key}`}
                  className="px-4 py-2.5 text-sm font-medium transition -mb-0.5 border-b-2"
                  style={{
                    color: type === tab.key ? colors.green : colors.blackLight,
                    borderColor: type === tab.key ? colors.green : 'transparent',
                  }}>
                  {tab.label}
                  {q && (
                    <span className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full"
                      style={{ backgroundColor: colors.border, color: colors.blackLight }}>
                      {tab.count}
                    </span>
                  )}
                </Link>
              ))}
            </div>

            {totalVisible === 0 ? (
              <div className="text-center py-24">
                <div className="text-5xl mb-4">🔍</div>
                <p className="text-lg font-medium mb-2" style={{ color: colors.black }}>
                  &ldquo;{q}&rdquo; 검색 결과가 없습니다
                </p>
                <p className="text-sm" style={{ color: colors.blackLight }}>
                  다른 키워드로 검색해보세요
                </p>
              </div>
            ) : (
              <div className="space-y-12">
                {showProductions && productions.length > 0 && (
                  <section>
                    <h2 className="text-base font-bold mb-4" style={{ color: colors.black }}>
                      🎬 공연
                      <span className="font-normal text-sm ml-2" style={{ color: colors.blackLight }}>
                        {productions.length}개
                      </span>
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                      {productions.map(p => (
                        <ProductionCard key={p.id} {...p} companyName={p.companies?.name} locale={locale} />
                      ))}
                    </div>
                  </section>
                )}

                {showAuditions && auditions.length > 0 && (
                  <section>
                    <h2 className="text-base font-bold mb-4" style={{ color: colors.black }}>
                      🎤 오디션
                      <span className="font-normal text-sm ml-2" style={{ color: colors.blackLight }}>
                        {auditions.length}개
                      </span>
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
                      {auditions.map(a => (
                        <AuditionCard key={a.id} {...a} companyName={a.companies?.name} today={today} locale={locale} />
                      ))}
                    </div>
                  </section>
                )}

                {showCompanies && companies.length > 0 && (
                  <section>
                    <h2 className="text-base font-bold mb-4" style={{ color: colors.black }}>
                      🏛️ {locale === 'ko' ? '공연예술 단체' : 'Performing Arts Organizations'}
                      <span className="font-normal text-sm ml-2" style={{ color: colors.blackLight }}>
                        {companies.length}개
                      </span>
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                      {companies.map(c => (
                        <CompanyCard key={c.id} {...c} />
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg font-medium" style={{ color: colors.blackLight }}>
              검색어를 입력하세요
            </p>
          </div>
        )}

      </div>
    </div>
  )
}
