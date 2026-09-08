'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function SessionGuard() {
  const pathname = usePathname()

  useEffect(() => {
    const check = async () => {
      const noRemember = localStorage.getItem('no-remember') === '1'
      const sessionActive = sessionStorage.getItem('session-active') === '1'

      // "로그인 상태 유지" 미선택 + 브라우저 재시작(sessionStorage 초기화) → 자동 로그아웃
      if (noRemember && !sessionActive) {
        localStorage.removeItem('no-remember')
        // IdleGuard 와 같은 이유로 서버 라우트를 쓴다 (쿠키를 확실히 만료시킨다)
        if (!pathname.startsWith('/login')) {
          window.location.assign('/auth/signout')
        }
      }
    }
    check()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
