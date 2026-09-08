'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'
import { deleteAudition } from './actions'

type Props = {
  auditionId: string
  auditionTitle: string
}

export default function DeleteAuditionButton({ auditionId, auditionTitle }: Props) {
  const t = useTranslations('dashboard')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    const confirmed = window.confirm(t('adminAudDeleteConfirm', { title: auditionTitle }))
    if (!confirmed) return

    setError('')
    startTransition(async () => {
      const result = await deleteAudition(auditionId)
      if (result.error) {
        setError(result.error)
        return
      }
      router.refresh()
    })
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        className="text-xs px-3 py-1 rounded-lg border transition hover:opacity-70 whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50"
        style={{ color: colors.red, borderColor: colors.red }}
        aria-label={t('adminAudDeleteAria', { title: auditionTitle })}
      >
        {isPending ? tCommon('deleting') : tCommon('delete')}
      </button>
      {error && (
        <p
          role="alert"
          className="absolute right-0 top-full z-10 mt-1 w-56 rounded-md bg-white p-2 text-right text-xs shadow-lg"
          style={{ color: colors.red }}
        >
          {error}
        </p>
      )}
    </div>
  )
}
