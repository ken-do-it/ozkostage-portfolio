'use client'

/**
 * [극단 관리 - 새 공연 등록 페이지] - /dashboard/company/productions/new
 *
 * 폼 자체는 운영자 등록 화면과 동일하므로 ProductionForm 에 있습니다.
 * 이 파일은 접근 권한 확인과 소속 극단 확인만 합니다.
 */
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import ProductionForm from '../_components/ProductionForm'

export default function NewProductionPage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [fetching, setFetching] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.push('/login')

      const { data: profile } = await supabase
        .from('users')
        .select('role, company_id')
        .eq('id', user.id)
        .single()

      if (!profile || (profile.role !== 'company_admin' && profile.role !== 'super_admin')) {
        return router.push('/dashboard')
      }
      setCompanyId(profile.company_id)
      setFetching(false)
    }
    fetchUser()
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
      heading={t('prodNewTitle')}
      subtitle={t('prodNewSubtitle')}
      // 출연진은 공연이 저장된 뒤에야 붙일 수 있으므로 바로 수정 화면으로 보낸다
      redirectTo={(id) => `/dashboard/company/productions/${id}?saved=1`}
      fixedCompanyId={companyId}
    />
  )
}
