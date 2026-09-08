'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toUserMessage } from '@/lib/dbErrors'

interface Props {
  postId: string
}

export default function PostActions({ postId }: Props) {
  const t = useTranslations('community')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const supabase = createClient()
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm(t('deleteConfirm'))) return
    setDeleting(true)

    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId)

    if (error) {
      alert(toUserMessage(error, '삭제에 실패했습니다.'))
      setDeleting(false)
      return
    }

    router.push('/community')
    router.refresh()
  }

  return (
    <div className="flex gap-2">
      <Link
        href={`/community/${postId}/edit`}
        className="px-3 py-1.5 rounded-lg text-xs font-medium border transition hover:opacity-70"
        style={{ color: colors.blue, borderColor: colors.blue + '66' }}>
        {tCommon('edit')}
      </Link>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="px-3 py-1.5 rounded-lg text-xs font-medium border transition hover:opacity-70"
        style={{ color: colors.red, borderColor: colors.red + '66' }}>
        {deleting ? '삭제 중...' : tCommon('delete')}
      </button>
    </div>
  )
}
