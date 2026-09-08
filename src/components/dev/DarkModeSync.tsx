'use client'

import { useEffect, useLayoutEffect } from 'react'
import { useVariant } from '@/components/dev/VariantContext'

// 서버에서는 useLayoutEffect 대신 useEffect 사용 (SSR 경고 방지)
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export function DarkModeSync() {
  const { variant, isDark } = useVariant()

  // useLayoutEffect: 브라우저 paint 전에 data-dark 속성을 설정
  // → 깜빡임(flash) 없이 즉시 적용
  useIsomorphicLayoutEffect(() => {
    const active = variant === 'A' && isDark
    document.documentElement.setAttribute('data-dark', String(active))
  }, [variant, isDark])

  return null
}
