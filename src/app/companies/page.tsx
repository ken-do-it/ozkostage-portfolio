/**
 * [극단 목록 페이지] - /companies
 */
import { createClient } from '@/lib/supabase/server'
import { logQueryError } from '@/lib/logError'
import { colors } from '@/lib/colors'
import CompanyCard from '@/components/cards/CompanyCard'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import type { Metadata } from 'next'

// 정적 metadata 는 로케일을 모른다. 영어 사용자에게도 한국어 제목·설명이 나가므로
// generateMetadata 로 바꿔 현재 로케일의 문구를 쓴다.
export async function generateMetadata(): Promise<Metadata> {
  const tm = await getTranslations('companies')
  return {
    title: tm('metaTitle'),
    description: tm('metaDescription'),
    alternates: { canonical: '/companies' },
  }
}

export const revalidate = 300

export default async function CompaniesPage() {
  const t = await getTranslations('companies')
  const tCommon = await getTranslations('common')
  const supabase = await createClient()

  // 필요한 컬럼만 — select('*')는 contact_email·contact_phone까지 공개 응답에 실어 보낸다.
  // is_active 필터는 sitemap에는 있었지만 여기엔 빠져 있어 비활성 극단이 노출되고 있었다.
  const { data: companies, error: companiesErr } = await supabase
    .from('companies')
    .select('id, name, slug, description, logo_url, city, founded_year')
    .eq('is_active', true)
    .order('created_at', { ascending: true })
  logQueryError('companies.list', companiesErr)

  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>

      {/* Apple 히어로 헤더 */}
      <section style={{ backgroundColor: '#000' }} className="px-4 pt-14 pb-12">
        <div className="max-w-6xl mx-auto">
          <Link href="/" className="md:hidden text-sm hover:opacity-70 transition inline-flex items-center gap-1 mb-6"
            style={{ color: '#2997ff' }}>← {tCommon('backHome')}</Link>
          <p className="text-sm font-semibold mb-2" style={{ color: '#2997ff', letterSpacing: '0.02em' }}>
            OzKoStage
          </p>
          <h1 style={{
            fontSize: 'clamp(2.4rem, 6vw, 52px)',
            fontWeight: 600,
            color: '#f5f5f7',
            letterSpacing: '-0.022em',
            lineHeight: 1.08,
          }}>
            {t('title')}
          </h1>
          <p className="mt-3 text-base" style={{ color: '#a1a1a6' }}>{t('subtitle')}</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {companies && companies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {companies.map((company) => (
              <CompanyCard key={company.id} {...company} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">🎭</div>
            <p className="text-lg font-medium mb-2" style={{ color: colors.black }}>{t('noResult')}</p>
            <p className="text-sm" style={{ color: colors.blackLight }}>{t('noResultHint')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
