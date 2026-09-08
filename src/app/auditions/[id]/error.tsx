'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { useTranslations } from 'next-intl'

export default function AuditionError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const t = useTranslations('auditions')

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div
      style={{ backgroundColor: colors.background, minHeight: '100vh' }}
      className="flex items-center justify-center px-4"
    >
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">🎤</div>
        <h1 className="text-2xl font-bold mb-3" style={{ color: colors.black }}>
          {t('detailErrorTitle')}
        </h1>
        <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
          {t('detailErrorDesc')}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="px-6 py-3 rounded-xl text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: colors.green }}
          >
            {t('detailErrorRetry')}
          </button>
          <Link
            href="/auditions"
            className="px-6 py-3 rounded-xl text-sm font-bold border transition hover:opacity-70"
            style={{ color: colors.black, borderColor: colors.border }}
          >
            {t('detailErrorBack')}
          </Link>
        </div>
      </div>
    </div>
  )
}
