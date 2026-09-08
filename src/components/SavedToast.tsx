'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { colors } from '@/lib/colors'

/**
 * URL에 ?saved=1 파라미터가 있을 때 상단에 "저장되었습니다" 팝업을 표시합니다.
 * - 팝업 표시 후 즉시 URL에서 파라미터를 제거합니다
 * - 3초 후 자동으로 사라집니다
 * - dashboard/layout.tsx에서 <Suspense>로 감싸서 사용합니다
 */
export default function SavedToast() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [visible, setVisible] = useState(false)

  // ?saved=1 감지 시 토스트 표시 + URL 파라미터 제거
  useEffect(() => {
    if (searchParams.get('saved') === '1') {
      setVisible(true)
      const params = new URLSearchParams(searchParams.toString())
      params.delete('saved')
      const newUrl = params.toString() ? `${pathname}?${params}` : pathname
      router.replace(newUrl, { scroll: false })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  // visible이 true가 되면 3초 후 자동 숨김
  useEffect(() => {
    if (!visible) return
    const timer = setTimeout(() => setVisible(false), 3000)
    return () => clearTimeout(timer)
  }, [visible])

  if (!visible) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: '80px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        backgroundColor: colors.green,
        color: 'white',
        padding: '12px 28px',
        borderRadius: '12px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
        fontSize: '14px',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        userSelect: 'none',
      }}>
      ✅ 저장되었습니다
    </div>
  )
}
