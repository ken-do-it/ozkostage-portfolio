'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { colors } from '@/lib/colors'

const IDLE_MS = 2 * 60 * 60 * 1000  // 2시간 비활성 후 경고
const WARN_MS = 60 * 1000           // 경고 후 1분 뒤 로그아웃

export default function IdleGuard() {
  const supabase = createClient()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showWarning, setShowWarning] = useState(false)
  const [countdown, setCountdown] = useState(60)

  const warnTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const logoutTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const countdownInterval = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearAll = useCallback(() => {
    if (warnTimer.current) clearTimeout(warnTimer.current)
    if (logoutTimer.current) clearTimeout(logoutTimer.current)
    if (countdownInterval.current) clearInterval(countdownInterval.current)
  }, [])

  const doLogout = useCallback(() => {
    clearAll()
    setShowWarning(false)
    localStorage.removeItem('no-remember')
    // 브라우저에서 signOut 을 부르면 네트워크가 불안정할 때 조용히 실패하고
    // 세션이 남는다. 서버 라우트로 이동해 쿠키를 확실히 만료시킨다.
    window.location.assign('/auth/signout')
  }, [clearAll])

  const startWarning = useCallback(() => {
    setShowWarning(true)
    setCountdown(60)
    countdownInterval.current = setInterval(() => {
      setCountdown(prev => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    logoutTimer.current = setTimeout(doLogout, WARN_MS)
  }, [doLogout])

  const resetTimer = useCallback(() => {
    clearAll()
    setShowWarning(false)
    warnTimer.current = setTimeout(startWarning, IDLE_MS - WARN_MS)
  }, [clearAll, startWarning])

  // 로그인 상태 감지
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setIsLoggedIn(!!session)
    })
    return () => subscription.unsubscribe()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 활동 이벤트 감지 (로그인 상태일 때만)
  useEffect(() => {
    if (!isLoggedIn) { clearAll(); return }

    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart']
    events.forEach(e => window.addEventListener(e, resetTimer, { passive: true }))
    resetTimer()

    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer))
      clearAll()
    }
  }, [isLoggedIn, resetTimer, clearAll])

  if (!showWarning) return null

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div className="rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl"
        style={{ backgroundColor: colors.background, border: `2px solid ${colors.border}` }}>
        <div className="text-center">
          <div className="text-4xl mb-4">⏱️</div>
          <h2 className="text-xl font-bold mb-3" style={{ color: colors.black }}>
            자동 로그아웃 예정
          </h2>
          <p className="text-sm mb-1" style={{ color: colors.blackLight }}>
            오랫동안 활동이 없습니다.
          </p>
          <p className="text-sm" style={{ color: colors.blackLight }}>
            <span className="font-bold text-lg" style={{ color: colors.red }}>
              {countdown}초
            </span>{' '}
            후 자동으로 로그아웃됩니다.
          </p>

          {/* 카운트다운 바 */}
          <div className="mt-4 h-1.5 rounded-full overflow-hidden"
            style={{ backgroundColor: colors.border }}>
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${(countdown / 60) * 100}%`,
                backgroundColor: countdown > 20 ? colors.green : colors.red,
              }}
            />
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={resetTimer}
              className="flex-1 py-2.5 rounded-lg font-bold text-white transition hover:opacity-80"
              style={{ backgroundColor: colors.green }}>
              계속 이용하기
            </button>
            <button
              onClick={doLogout}
              className="flex-1 py-2.5 rounded-lg font-bold border-2 transition hover:opacity-70"
              style={{ color: colors.blackLight, borderColor: colors.border }}>
              로그아웃
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
