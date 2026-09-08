'use client'

import { sendGAEvent } from '@next/third-parties/google'
import { colors } from '@/lib/colors'

interface Props {
  productionId: string
  productionTitle: string
  /** 'button'은 하단 예매 버튼, 'link'는 가격 행처럼 본문 안에 놓이는 인라인 링크 */
  variant?: 'button' | 'link'
  children?: React.ReactNode
}

export default function TicketButton({
  productionId,
  productionTitle,
  variant = 'button',
  children,
}: Props) {
  // 목적지는 서버가 DB에서 조회한다 — URL을 쿼리로 넘기면 오픈 리다이렉트가 된다
  const trackingUrl = `/api/track?prod=${productionId}`

  const handleClick = () => {
    sendGAEvent('event', 'ticket_click', {
      production_id: productionId,
      production_title: productionTitle,
    })
  }

  // 예매로 향하는 경로는 전부 이 컴포넌트를 거치게 해서 추적 URL과 GA 이벤트를 한 곳에 둔다
  if (variant === 'link') {
    return (
      <a
        href={trackingUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className="text-sm font-bold underline underline-offset-2 transition hover:opacity-70 w-fit"
        style={{ color: colors.green }}
      >
        {children}
      </a>
    )
  }

  return (
    <a
      href={trackingUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className="inline-block w-full text-center px-6 py-4 rounded-xl text-base font-bold text-white transition hover:opacity-80"
      style={{ backgroundColor: colors.green }}
    >
      {children ?? '🎟️ 티켓 예매하기'}
    </a>
  )
}
