'use client'
/* eslint-disable @next/next/no-img-element -- lightbox images preserve their intrinsic dimensions */

import { useState, useEffect, useCallback } from 'react'

interface Props {
  urls: string[]
}

export default function PortfolioGallery({ urls }: Props) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const prev = useCallback(() => {
    setLightboxIndex(i => i !== null ? (i - 1 + urls.length) % urls.length : null)
  }, [urls.length])

  const next = useCallback(() => {
    setLightboxIndex(i => i !== null ? (i + 1) % urls.length : null)
  }, [urls.length])

  useEffect(() => {
    if (lightboxIndex === null) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'Escape') setLightboxIndex(null)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [lightboxIndex, prev, next])

  if (urls.length === 0) return null

  return (
    <>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {urls.map((url, idx) => (
          <button
            key={idx}
            onClick={() => setLightboxIndex(idx)}
            className="rounded-xl overflow-hidden focus:outline-none group cursor-default"
            style={{ aspectRatio: '1/1' }}>
            <img
              src={url}
              alt={`포트폴리오 ${idx + 1}`}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
          </button>
        ))}
      </div>

      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
          onClick={() => setLightboxIndex(null)}>

          {/* 닫기 */}
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-5 text-white text-3xl font-light hover:opacity-70 transition"
            style={{ lineHeight: 1 }}>
            ✕
          </button>

          <div className="relative flex items-center" onClick={(e) => e.stopPropagation()}>
            {/* 이전 */}
            {urls.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); prev() }}
                className="absolute -left-10 text-white text-4xl font-light hover:opacity-70 transition select-none"
                style={{ lineHeight: 1 }}>
                ‹
              </button>
            )}

            <img
              src={urls[lightboxIndex]}
              alt="포트폴리오"
              className="rounded-xl object-contain"
              style={{ maxHeight: '90vh', maxWidth: '80vw' }}
            />

            {/* 다음 */}
            {urls.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); next() }}
                className="absolute -right-10 text-white text-4xl font-light hover:opacity-70 transition select-none"
                style={{ lineHeight: 1 }}>
                ›
              </button>
            )}
          </div>

          {/* 페이지 표시 */}
          {urls.length > 1 && (
            <div className="absolute bottom-4 text-white text-sm opacity-70">
              {lightboxIndex + 1} / {urls.length}
            </div>
          )}
        </div>
      )}
    </>
  )
}
