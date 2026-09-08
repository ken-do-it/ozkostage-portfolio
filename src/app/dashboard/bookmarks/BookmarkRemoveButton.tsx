'use client'

/**
 * [찜 취소 버튼 컴포넌트]
 *
 * 찜 목록 페이지에서 찜을 취소하는 클라이언트 컴포넌트입니다.
 * 클릭 시 해당 bookmark를 DB에서 삭제하고 페이지를 갱신합니다.
 */
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'

export default function BookmarkRemoveButton({ bookmarkId }: { bookmarkId: string }) {
  const t = useTranslations('dashboard')
  const [removing, setRemoving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleRemove = async () => {
    setRemoving(true)
    await supabase.from('bookmarks').delete().eq('id', bookmarkId)
    router.refresh()
  }

  return (
    <button
      onClick={handleRemove}
      disabled={removing}
      className="text-xs px-3 py-1.5 rounded-lg border transition hover:opacity-70 w-full"
      style={{ color: colors.red, borderColor: colors.red + '66' }}>
      {removing ? t('bookmarkRemoving') : t('bookmarkRemoveBtn')}
    </button>
  )
}
