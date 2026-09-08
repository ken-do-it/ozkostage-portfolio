'use client'

/**
 * [애드센스 광고 자리]
 *
 * 승인 전에는 광고가 채워지지 않아 빈 공간만 남습니다. 그래서 기본적으로 **아무것도
 * 렌더하지 않고**, 환경변수 `NEXT_PUBLIC_ADS_ENABLED=true` 일 때만 실제 슬롯을 그립니다.
 * 승인이 나면 Vercel 환경변수만 켜면 되고 코드는 건드리지 않아도 됩니다.
 *
 * 스크립트 자체는 layout.tsx 에서 이미 로드하고 있습니다(심사에 필요).
 *
 * 주의: 로그인 이후 화면(대시보드)에는 넣지 마세요. 애드센스 정책상 콘텐츠가 없는
 * 페이지에 광고를 두면 문제가 됩니다.
 */
import { useEffect } from 'react'

const CLIENT_ID = 'ca-pub-2950143021310297'
const ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED === 'true'

type Props = {
  /** 애드센스에서 발급받은 슬롯 ID */
  slot: string
  /** 가로로 길게 채우는 자리(본문 사이)인지, 사각형인지 */
  format?: 'auto' | 'fluid'
  /** 목록 사이에 끼워 넣을 때 쓰는 레이아웃 키 */
  layoutKey?: string
  className?: string
}

export default function AdSlot({ slot, format = 'auto', layoutKey, className }: Props) {
  useEffect(() => {
    if (!ENABLED) return
    try {
      // 광고 스크립트가 이 자리를 채우도록 알린다
      const w = window as unknown as { adsbygoogle?: unknown[] }
      w.adsbygoogle = w.adsbygoogle ?? []
      w.adsbygoogle.push({})
    } catch {
      // 광고 로딩 실패가 페이지를 망가뜨리면 안 된다
    }
  }, [])

  if (!ENABLED) return null

  return (
    <ins
      className={`adsbygoogle block ${className ?? ''}`}
      style={{ display: 'block' }}
      data-ad-client={CLIENT_ID}
      data-ad-slot={slot}
      data-ad-format={format}
      data-ad-layout-key={layoutKey}
      data-full-width-responsive="true"
    />
  )
}
