'use client'

/**
 * [관리자 이벤트 삭제 버튼]
 *
 * 관리자 이벤트 목록은 서버 컴포넌트라 삭제 동작만 클라이언트로 떼어냈습니다.
 * 삭제 후에는 `router.refresh()` 로 서버 목록을 다시 받아옵니다.
 */
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'

export default function DeleteEventButton({ eventId }: { eventId: string }) {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const handleDelete = async () => {
    if (!confirm(t('eventDeleteConfirm'))) return
    setBusy(true)

    const supabase = createClient()
    // RLS 에 막힌 DELETE 는 오류 없이 0행을 돌려준다. 지워졌는지 되읽어 확인한다.
    const { data, error } = await supabase
      .from('events').delete().eq('id', eventId).select('id')

    if (error) {
      alert(`${t('eventDeleteFailed')}: ${error.message}`)
      setBusy(false)
      return
    }
    if (!data || data.length === 0) {
      alert(t('formSaveBlocked'))
      setBusy(false)
      return
    }

    router.refresh()
  }

  return (
    <button type="button" onClick={handleDelete} disabled={busy}
      className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70 whitespace-nowrap disabled:opacity-50"
      style={{ color: colors.red, borderColor: colors.red }}>
      {busy ? tCommon('deleting') : tCommon('delete')}
    </button>
  )
}
