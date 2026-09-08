import Link from 'next/link'
import Image from 'next/image'
import { colors } from '@/lib/colors'
import { formatDate } from '@/lib/date'
import { computeProductionStatus, getStatusBadge, isEarlyBirdActive } from '@/lib/productionStatus'
import ProductionMetaItem from '@/components/ProductionMetaItem'

type Props = {
  id: string
  title: string
  slug: string
  poster_url: string | null
  status: string | null
  venue?: string | null
  performance_start?: string | null
  performance_end?: string | null
  ticket_price?: string | null
  early_bird_price?: string | null
  early_bird_deadline?: string | null
  companyName?: string | null
  priority?: boolean
  /** 'ko' | 'en' — 서버/클라이언트 어디서 쓰이든 표기를 맞추기 위해 넘겨받는다 */
  locale?: string
}

function formatPrice(price: string) {
  return price.includes('$') ? price : `AU$${price}`
}

export default function ProductionCard({
  title, slug, poster_url, status, venue,
  performance_start, performance_end,
  ticket_price, early_bird_price, early_bird_deadline,
  companyName, priority = false, locale = 'ko',
}: Props) {
  // 시드니 날짜 기준 — 서버(UTC)로 비교하면 마감일 당일에 화면마다 배지가 달라진다
  const isEarlyBird = isEarlyBirdActive(early_bird_price, early_bird_deadline)
  const effectiveStatus = computeProductionStatus(performance_start, performance_end, status)
  const badge = getStatusBadge(effectiveStatus)

  return (
    <Link href={`/productions/${slug}`} className="group flex flex-col">

      {/* 포스터 */}
      <div className="rounded-2xl overflow-hidden mb-2.5 relative"
        style={{ aspectRatio: '3/4', backgroundColor: colors.green + '15' }}>
        {poster_url ? (
          <Image src={poster_url} alt={title} fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition duration-300"
            priority={priority} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <span className="text-5xl">🎬</span>
            <span className="text-xs" style={{ color: colors.blackLight }}>포스터 준비중</span>
          </div>
        )}
      </div>

      {/* 배지 */}
      <div className="flex flex-wrap gap-1 mb-1.5">
        {isEarlyBird ? (
          <span className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ backgroundColor: colors.gold, color: colors.black }}>
            얼리버드 할인
          </span>
        ) : (
          <span className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
            style={{ backgroundColor: badge.color }}>
            {badge.label}
          </span>
        )}
      </div>

      {/* 제목 */}
      <p className="font-bold text-base leading-snug mb-1 line-clamp-2 group-hover:opacity-70 transition"
        style={{ color: colors.black }}>
        {title}
      </p>

      {companyName && (
        <ProductionMetaItem icon="company" className="mb-0.5 text-sm" color={colors.blackLight}>
          <p className="truncate">{companyName}</p>
        </ProductionMetaItem>
      )}
      {venue && (
        <ProductionMetaItem icon="venue" className="mb-0.5 text-sm" color={colors.blackLight}>
          <p className="truncate">{venue}</p>
        </ProductionMetaItem>
      )}
      {performance_start && (
        <ProductionMetaItem icon="date" className="mb-1 text-sm" color={colors.blackLight}>
          <p>
            {formatDate(performance_start, locale)}
            {performance_end && ` ~ ${formatDate(performance_end, locale, { month: 'numeric', day: 'numeric' })}`}
          </p>
        </ProductionMetaItem>
      )}

      {/* 가격 */}
      {isEarlyBird && early_bird_price ? (
        <ProductionMetaItem icon="price" className="mt-0.5" color={colors.green}>
          <div className="flex items-center gap-2">
            {ticket_price && (
              <span className="text-sm line-through" style={{ color: colors.blackLight }}>
                {formatPrice(ticket_price)}
              </span>
            )}
            <span className="text-base font-bold">{formatPrice(early_bird_price)}</span>
          </div>
        </ProductionMetaItem>
      ) : ticket_price ? (
        <ProductionMetaItem icon="price" className="mt-0.5 text-sm font-bold" color={colors.black}>
          <p>{formatPrice(ticket_price)}</p>
        </ProductionMetaItem>
      ) : null}

    </Link>
  )
}
