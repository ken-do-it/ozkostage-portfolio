'use client'

/**
 * [대시보드 오류 화면 - 공용]
 *
 * dashboard / dashboard/company / dashboard/admin 세 곳의 error.tsx 가
 * 글자 하나 다르지 않게 같은 내용이어서 여기로 모았습니다.
 *
 * `useTranslations` 를 쓸 수 있는 이유: NextIntlClientProvider 가 루트
 * layout(src/app/layout.tsx)에 있어 이 경계보다 위에 있습니다. 경계가
 * 렌더될 때도 provider 는 살아 있습니다.
 */
import { useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { colors } from '@/lib/colors'

export default function DashboardErrorState({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const t = useTranslations('dashboard')

  useEffect(() => { console.error(error) }, [error])

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-5xl mb-4">⚠️</div>
      <h2 className="text-xl font-bold mb-2" style={{ color: colors.black }}>
        {t('errorTitle')}
      </h2>
      <p className="text-sm mb-6" style={{ color: colors.blackLight }}>
        {error.message || t('errorFallback')}
      </p>
      <button onClick={reset}
        className="px-6 py-2.5 rounded-lg text-sm font-bold text-white transition hover:opacity-80"
        style={{ backgroundColor: colors.green }}>
        {t('errorRetry')}
      </button>
    </div>
  )
}
