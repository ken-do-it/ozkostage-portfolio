'use client'
/* eslint-disable @next/next/no-img-element -- the full-screen lightbox preserves the source image dimensions */

import { useState } from 'react'
import Image from 'next/image'
import { colors } from '@/lib/colors'

interface Props {
  imageUrl: string | null
  name: string
}

export default function ProfileAvatar({ imageUrl, name }: Props) {
  const [lightbox, setLightbox] = useState(false)

  return (
    <>
      {imageUrl ? (
        <button
          onClick={() => setLightbox(true)}
          className="relative w-28 h-28 rounded-full overflow-hidden flex-shrink-0 border-4 focus:outline-none transition cursor-default group"
          style={{ borderColor: colors.background, backgroundColor: colors.green }}>
          <Image src={imageUrl} alt={name} fill sizes="112px" className="object-cover group-hover:scale-105 transition duration-300" />
        </button>
      ) : (
        <div className="w-28 h-28 rounded-full overflow-hidden flex-shrink-0 border-4 flex items-center justify-center text-4xl text-white font-bold"
          style={{ borderColor: colors.background, backgroundColor: colors.green }}>
          {name.charAt(0)}
        </div>
      )}

      {lightbox && imageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
          onClick={() => setLightbox(false)}>
          <button
            onClick={() => setLightbox(false)}
            className="absolute top-4 right-5 text-white text-3xl font-light hover:opacity-70 transition"
            style={{ lineHeight: 1 }}>
            ✕
          </button>
          <img
            src={imageUrl}
            alt={name}
            className="rounded-xl object-contain"
            style={{ maxHeight: '90vh', maxWidth: '90vw' }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}
