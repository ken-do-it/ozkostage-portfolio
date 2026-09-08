/**
 * [지역 목록 페이지] - /locations
 */
import { createClient } from '@/lib/supabase/server'
import { logQueryError } from '@/lib/logError'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { getTranslations } from 'next-intl/server'

export const revalidate = 600

const STATE_LABEL: Record<string, string> = {
  NSW: 'New South Wales',
  VIC: 'Victoria',
  QLD: 'Queensland',
  WA: 'Western Australia',
  SA: 'South Australia',
  ACT: 'Australian Capital Territory',
  TAS: 'Tasmania',
  NT: 'Northern Territory',
}

export default async function LocationsPage() {
  const t = await getTranslations('locations')
  const tCommon = await getTranslations('common')
  const supabase = await createClient()

  const { data: cities, error: citiesErr } = await supabase
    .from('cities')
    .select('id, name, slug, state')
    .order('name', { ascending: true })
  logQueryError('locations.cities', citiesErr)

  // 각 도시별 극단 수 조회 후 극단이 있는 도시만 표시
  const citiesWithCount = (await Promise.all(
    (cities ?? []).map(async (city) => {
      const { count } = await supabase
        .from('companies')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true)
        .ilike('city', city.name)
      return { ...city, companyCount: count ?? 0 }
    })
  )).filter(city => city.companyCount > 0)

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link href="/" className="md:hidden text-sm hover:opacity-70 transition inline-flex items-center gap-1 mb-4" style={{ color: colors.green }}>← {tCommon('backHome')}</Link>

        {/* 헤더 */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-3" style={{ color: colors.black }}>{t('title')}</h1>
          <p style={{ color: colors.blackLight }}>{t('subtitle')}</p>
          <div className="w-16 h-1 rounded-full mx-auto mt-4" style={{ backgroundColor: colors.green }}></div>
        </div>

        {citiesWithCount.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {citiesWithCount.map((city) => (
              <Link key={city.id} href={`/locations/${city.slug}`}
                className="rounded-2xl border-2 p-6 hover:shadow-md transition group"
                style={{ borderColor: colors.border, backgroundColor: colors.background }}>
                <div className="text-3xl mb-3">📍</div>
                <h2 className="text-lg font-bold mb-1 group-hover:opacity-70 transition"
                  style={{ color: colors.black }}>
                  {city.name}
                </h2>
                {city.state && (
                  <p className="text-xs mb-2" style={{ color: colors.blackLight }}>
                    {STATE_LABEL[city.state] ?? city.state}
                  </p>
                )}
                <p className="text-sm font-medium" style={{ color: colors.green }}>
                  {t('companiesCount', { count: city.companyCount })}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">📍</div>
            <p className="text-lg font-medium mb-2" style={{ color: colors.black }}>{t('noResult')}</p>
            <p className="text-sm" style={{ color: colors.blackLight }}>{t('noResultHint')}</p>
          </div>
        )}

      </div>
    </div>
  )
}
