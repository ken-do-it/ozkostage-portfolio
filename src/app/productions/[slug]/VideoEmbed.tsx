'use client'

import { useState } from 'react'
import Image from 'next/image'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faYoutube, faInstagram, faVimeo } from '@fortawesome/free-brands-svg-icons'
import { faLink, faPlay } from '@fortawesome/free-solid-svg-icons'
import { colors } from '@/lib/colors'

export type VideoInfo = {
  type: 'embed' | 'link'
  platform: 'youtube' | 'vimeo' | 'instagram' | 'other'
  src: string
  thumbnailUrl?: string
}

export default function VideoEmbed({ info }: { info: VideoInfo }) {
  const [playing, setPlaying] = useState(false)

  if (info.type === 'link') {
    return (
      <a href={info.src} target="_blank" rel="noopener noreferrer"
        className="flex flex-col items-center justify-center gap-2 w-32 py-5 rounded-xl font-bold text-white transition hover:opacity-80"
        style={info.platform === 'instagram'
          ? { background: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)' }
          : { backgroundColor: colors.green }}>
        <FontAwesomeIcon icon={info.platform === 'instagram' ? faInstagram : faLink} className="text-2xl" />
        <span className="text-xs text-center leading-snug px-2">
          {info.platform === 'instagram' ? (
            <>{`Instagram`}<br />{`영상 보러가기`}</>
          ) : (
            <>{`홍보 영상`}<br />{`보러가기`}</>
          )}
        </span>
      </a>
    )
  }

  const platformIcon = info.platform === 'youtube' ? faYoutube : faVimeo
  const platformColor = info.platform === 'youtube' ? '#FF0000' : '#1AB7EA'
  const platformLabel = info.platform === 'youtube' ? 'YouTube' : 'Vimeo'
  const autoplaySrc = `${info.src}?autoplay=1`

  if (playing || !info.thumbnailUrl) {
    return (
      <div className="relative w-full rounded-xl overflow-hidden" style={{ paddingTop: '56.25%', flexBasis: '100%' }}>
        <iframe
          src={playing ? autoplaySrc : info.src}
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden cursor-pointer group"
      style={{ paddingTop: '56.25%', flexBasis: '100%' }}
      onClick={() => setPlaying(true)}>
      <Image
        src={info.thumbnailUrl}
        alt="영상 썸네일"
        fill
        sizes="(max-width: 768px) 100vw, 700px"
        className="object-cover transition group-hover:scale-105"
      />
      {/* 어두운 오버레이 */}
      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/45 transition" />
      {/* 재생 버튼 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-lg
          group-hover:scale-110 transition">
          <FontAwesomeIcon icon={faPlay} className="text-xl" style={{ color: '#333', marginLeft: '3px' }} />
        </div>
      </div>
      {/* 플랫폼 뱃지 */}
      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
        style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}>
        <FontAwesomeIcon icon={platformIcon} style={{ color: platformColor }} />
        <span className="text-white text-xs font-semibold">{platformLabel}</span>
      </div>
    </div>
  )
}
