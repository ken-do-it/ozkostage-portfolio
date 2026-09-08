'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { colors } from '@/lib/colors'

interface Props {
  posterUrl: string
  alt: string
}

export default function PosterLightbox({ posterUrl, alt }: Props) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      {/* 썸네일 — 클릭하면 라이트박스 열림 */}
      <div
        className="rounded-2xl overflow-hidden border-2 aspect-[3/4] relative flex items-center justify-center cursor-zoom-in"
        style={{ borderColor: colors.border, backgroundColor: colors.green + '11' }}
        onClick={() => setOpen(true)}
        title="클릭하여 크게 보기"
      >
        <Image
          src={posterUrl} alt={alt} fill
          sizes="(max-width: 768px) 100vw, 288px"
          className="object-cover transition-opacity hover:opacity-90"
        />
        {/* 확대 힌트 아이콘 */}
        <div className="absolute bottom-2 right-2 w-7 h-7 rounded-full flex items-center justify-center opacity-70"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}>
          <span className="text-white text-xs">⤢</span>
        </div>
      </div>

      {/* 라이트박스 오버레이 */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(8px)' }}
          onClick={() => setOpen(false)}
        >
          {/* 닫기 버튼 */}
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center text-white text-xl transition hover:opacity-70 z-10"
            style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
            onClick={() => setOpen(false)}
            aria-label="닫기"
          >
            ✕
          </button>

          {/* 이미지 — 클릭 이벤트 전파 차단 */}
          <div
            className="relative w-full max-w-sm md:max-w-md"
            style={{ aspectRatio: '3/4' }}
            onClick={e => e.stopPropagation()}
          >
            <Image
              src={posterUrl} alt={alt} fill
              sizes="(max-width: 768px) 90vw, 448px"
              className="object-contain rounded-xl"
              style={{ boxShadow: '0 8px 60px rgba(0,0,0,0.8)' }}
            />
          </div>
        </div>
      )}
    </>
  )
}
