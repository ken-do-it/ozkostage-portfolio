'use client'

/**
 * [극단 관리 - 새 오디션 공고 등록 페이지] - /dashboard/company/auditions/new
 *
 * 폼 자체는 수정 화면과 동일하므로 AuditionForm 에 있습니다.
 * 이 파일은 제목·안내문·저장 후 이동 경로만 정합니다.
 * (super_admin도 이 경로를 씁니다. 극단 선택 드롭다운은 폼 안에서 처리)
 */
import { useTranslations } from 'next-intl'
import AuditionForm from '../_components/AuditionForm'

export default function NewAuditionPage() {
  const t = useTranslations('dashboard')

  return (
    <AuditionForm
      heading={t('audNewTitle')}
      subtitle={t('audNewSubtitle')}
      redirectTo={(isSuperAdmin) =>
        isSuperAdmin ? '/dashboard/admin/auditions?saved=1' : '/dashboard/company/auditions?saved=1'
      }
    />
  )
}
