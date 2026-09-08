'use client'

/**
 * [극단 관리 - 오디션 공고 수정 페이지] - /dashboard/company/auditions/[id]
 *
 * 폼 자체는 등록 화면과 동일하므로 AuditionForm 에 있습니다.
 * 이 파일은 제목·안내문·저장 후 이동 경로와 삭제 버튼만 담당합니다.
 */
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import AuditionForm from '../_components/AuditionForm'

export default function EditAuditionPage() {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const params = useParams()
  const [supabase] = useState(createClient)
  const id = params.id as string

  const handleDelete = async (
    isSuperAdmin: boolean,
    title: string,
    setError: (m: string) => void,
  ) => {
    if (!confirm(`"${title}" ${t('audDeleteConfirm')}`)) return

    const { error: deleteError } = await supabase
      .from('auditions').delete().eq('id', id)

    if (deleteError) {
      setError(tCommon('delete') + ': ' + deleteError.message)
      return
    }

    router.refresh()
    router.push(isSuperAdmin ? '/dashboard/admin/auditions' : '/dashboard/company/auditions')
  }

  return (
    <AuditionForm
      heading={t('audEditTitle')}
      subtitle={t('audEditSubtitle')}
      auditionId={id}
      redirectTo={(isSuperAdmin) =>
        isSuperAdmin ? '/dashboard/admin/auditions?saved=1' : '/dashboard/company/auditions?saved=1'
      }
      headerAction={({ isSuperAdmin, title, setError }) => (
        <button onClick={() => handleDelete(isSuperAdmin, title, setError)}
          className="px-4 py-2 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
          style={{ backgroundColor: colors.red }}>
          {tCommon('delete')}
        </button>
      )}
    />
  )
}
