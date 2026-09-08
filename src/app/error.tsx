'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { colors } from '@/lib/colors'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div
      style={{ backgroundColor: colors.background, minHeight: '100vh' }}
      className="flex items-center justify-center px-4"
    >
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">⚠️</div>
        <h1 className="text-2xl font-bold mb-3" style={{ color: colors.black }}>
          문제가 발생했습니다
        </h1>
        <p className="text-sm mb-8" style={{ color: colors.blackLight }}>
          일시적인 오류입니다. 잠시 후 다시 시도해주세요.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="px-6 py-3 rounded-xl text-sm font-bold text-white transition hover:opacity-80"
            style={{ backgroundColor: colors.green }}
          >
            다시 시도
          </button>
          <Link
            href="/"
            className="px-6 py-3 rounded-xl text-sm font-bold border transition hover:opacity-70"
            style={{ color: colors.black, borderColor: colors.border }}
          >
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  )
}
