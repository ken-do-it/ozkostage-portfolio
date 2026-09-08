'use client'

/**
 * [관리자 - 새 공연 등록 페이지] - /dashboard/admin/productions/new
 *
 * 폼 자체는 극단 관리자 등록 화면과 동일하므로 ProductionForm 에 있습니다.
 * 이 파일은 super_admin 확인과 극단 목록 조회만 합니다.
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import ProductionForm, { type CompanyOption } from '../../../company/productions/_components/ProductionForm'

export default function AdminNewProductionPage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [companies, setCompanies] = useState<CompanyOption[]>([])
  const [fetching, setFetching] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')

      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role !== 'super_admin') return router.push('/dashboard')

      const { data } = await supabase
        .from('companies')
        .select('id, name')
        .eq('is_active', true)
        .order('name')

      if (data) setCompanies(data)
      setFetching(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (fetching) {
    return (
      <div className="flex items-center justify-center h-64">
        <p style={{ color: colors.blackLight }}>{tCommon('loading')}</p>
      </div>
    )
  }

  return (
    <ProductionForm
      heading={t('adminProdNewTitle')}
      subtitle={t('adminProdNewSubtitle')}
      // 출연진은 공연이 저장된 뒤에야 붙일 수 있으므로 바로 수정 화면으로 보낸다
      redirectTo={(id) => `/dashboard/company/productions/${id}?saved=1`}
      companyOptions={companies}
    />
  )
}
