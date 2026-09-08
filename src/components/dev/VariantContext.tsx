'use client'

import { createContext, useContext, useState, useSyncExternalStore, useCallback, useEffect } from 'react'

export type Variant = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'

export const VARIANTS: { id: Variant; label: string }[] = [
  { id: 'F', label: 'F — Cover Flow (현재+지난공연)' },
]

const VARIANT_KEY = 'dev_variant'
const DARK_KEY = 'variant_a_dark'

type ContextType = {
  variant: Variant
  setVariant: (v: Variant) => void
  isDark: boolean
  toggleDark: () => void
}

const VariantContext = createContext<ContextType>({
  variant: 'A',
  setVariant: () => {},
  isDark: false,
  toggleDark: () => {},
})

function subscribeVariant(cb: () => void) {
  window.addEventListener('storage', cb)
  return () => window.removeEventListener('storage', cb)
}

export function VariantProvider({ children }: { children: React.ReactNode }) {
  // variant — useSyncExternalStore로 탭 간 동기화
  const storedVariant = useSyncExternalStore(
    subscribeVariant,
    () => (localStorage.getItem(VARIANT_KEY) as Variant | null) ?? 'F',
    () => 'F' as Variant,
  )
  const [variantOverride, setVariantOverride] = useState<Variant | null>(null)
  const variant = variantOverride ?? storedVariant

  const setVariant = useCallback((v: Variant) => {
    setVariantOverride(v)
    localStorage.setItem(VARIANT_KEY, v)
  }, [])

  // 다크모드 — SSR은 false, 클라이언트 마운트 직후 useLayoutEffect로 localStorage 동기화
  // useLayoutEffect는 paint 전에 실행되므로 깜빡임 없음
  const [isDark, setIsDark] = useState<boolean>(false)

  useEffect(() => {
    queueMicrotask(() => setIsDark(localStorage.getItem(DARK_KEY) === 'true'))
  }, [])

  const toggleDark = useCallback(() => {
    setIsDark(prev => {
      const next = !prev
      localStorage.setItem(DARK_KEY, String(next))
      return next
    })
  }, [])

  return (
    <VariantContext.Provider value={{ variant, setVariant, isDark, toggleDark }}>
      {children}
    </VariantContext.Provider>
  )
}

export function useVariant() {
  return useContext(VariantContext)
}
