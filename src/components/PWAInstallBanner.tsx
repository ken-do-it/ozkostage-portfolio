'use client'

import { useEffect, useState } from 'react'
import { colors } from '@/lib/colors'
import Image from 'next/image'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function PWAInstallBanner() {
  const [show, setShow] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isIOSGuide, setIsIOSGuide] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    // 데스크탑이면 표시 안 함 (터치 미지원 기기)
    if (!window.matchMedia('(pointer: coarse)').matches) return
    // 이미 PWA로 실행 중이면 영구 숨김
    if (window.matchMedia('(display-mode: standalone)').matches) return
    // 설치 완료 후 영구 숨김
    if (localStorage.getItem('pwa-installed')) return
    // 이번 세션에 이미 표시했으면 숨김 (세션당 1회)
    if (sessionStorage.getItem('pwa-banner-shown')) return

    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window as Window & { MSStream?: unknown }).MSStream
    queueMicrotask(() => setIsIOS(ios))

    if (ios) {
      sessionStorage.setItem('pwa-banner-shown', '1')
      queueMicrotask(() => setShow(true))
      return
    }

    // Android Chrome: beforeinstallprompt 이벤트 대기
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      sessionStorage.setItem('pwa-banner-shown', '1')
      setShow(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (isIOS) {
      setIsIOSGuide(true)
      return
    }
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      localStorage.setItem('pwa-installed', '1')
      setShow(false)
    }
  }

  const handleDismiss = () => {
    setShow(false)
    setIsIOSGuide(false)
  }

  if (!show) return null

  return (
    <div
      className="fixed bottom-[calc(64px+env(safe-area-inset-bottom))] left-0 right-0 z-50 p-4 md:bottom-0"
      style={{ backgroundColor: 'transparent' }}>
      <div
        className="max-w-lg mx-auto rounded-2xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: '#0D1B2A', border: `1px solid ${colors.border}` }}>

        {!isIOSGuide ? (
          /* 기본 배너 */
          <div className="flex items-center gap-3 p-4">
            {/* 아이콘 */}
            <Image src="/icons/icon-96.png" alt="OzKoStage" width={48} height={48}
              className="w-12 h-12 rounded-xl flex-shrink-0" />

            {/* 텍스트 */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white leading-tight">
                앱으로 설치하기
              </p>
              <p className="text-xs mt-0.5" style={{ color: colors.blackLight }}>
                홈 화면에서 더 빠르게 접속할 수 있어요
              </p>
            </div>

            {/* 버튼 */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleInstall}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white transition hover:opacity-80"
                style={{ backgroundColor: colors.green }}>
                설치
              </button>
              <button
                onClick={handleDismiss}
                className="px-3 py-2 rounded-lg text-xs font-bold transition hover:opacity-70"
                style={{ color: colors.blackLight }}>
                닫기
              </button>
            </div>
          </div>
        ) : (
          /* iOS 설치 안내 */
          <div className="p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-white">📱 홈 화면에 추가하는 방법</p>
              <button onClick={handleDismiss}
                className="text-xs hover:opacity-70 transition"
                style={{ color: colors.blackLight }}>닫기</button>
            </div>
            <ol className="space-y-2">
              {[
                '하단 공유 버튼(□↑)을 탭하세요',
                '"홈 화면에 추가"를 선택하세요',
                '우측 상단 "추가"를 탭하세요',
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-2 text-xs" style={{ color: colors.blackLight }}>
                  <span className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: colors.green }}>{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
