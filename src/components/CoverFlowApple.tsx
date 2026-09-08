'use client'

import { memo, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type PanInfo,
  type MotionValue,
} from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export interface CoverFlowItem {
  id: string | number
  image: string | null
  title: string
  slug: string
}

interface CardProps {
  item: CoverFlowItem
  index: number
  scrollX: MotionValue<number>
  width: number
  height: number
  stackSpacing: number
  centerGap: number
  rotation: number
  showReflection: boolean
  reflectionFilterId?: string
  reduceMotion: boolean
  onCardClick: (index: number) => void
}

const CoverFlowCard = memo(function CoverFlowCard({
  item,
  index,
  scrollX,
  width,
  height,
  stackSpacing,
  centerGap,
  rotation,
  showReflection,
  reflectionFilterId,
  reduceMotion,
  onCardClick,
}: CardProps) {
  const rotateY = useTransform(scrollX, (value) => {
    if (reduceMotion) return 0
    const pos = index - value
    const absPos = Math.abs(pos)
    return absPos < 0.5 ? -pos * (rotation * 2) : pos < 0 ? rotation : -rotation
  })

  const x = useTransform(scrollX, (value) => {
    const pos = index - value
    const absPos = Math.abs(pos)
    if (absPos < 1) return pos * centerGap
    return pos < 0
      ? -centerGap - (absPos - 1) * stackSpacing
      : centerGap + (absPos - 1) * stackSpacing
  })

  const z = useTransform(scrollX, (value) => {
    if (reduceMotion) return 0
    const absPos = Math.abs(index - value)
    return absPos > 0.5 ? -200 : absPos * -400
  })

  const zIndex = useTransform(scrollX, (value) => 1000 - Math.round(Math.abs(index - value) * 10))

  const filterStyle = useTransform(
    scrollX,
    (value) => `brightness(${Math.abs(index - value) < 0.5 ? 1 : 0.45}) grayscale(${Math.abs(index - value) < 0.5 ? 0 : 0.6})`,
  )

  return (
    <motion.div
      className="absolute top-1/2 left-1/2 cursor-pointer"
      style={{
        width,
        height,
        marginTop: -height / 2,
        marginLeft: -width / 2,
        x,
        z,
        rotateY,
        zIndex,
        filter: filterStyle,
        pointerEvents: 'auto',
      }}
      onClick={() => onCardClick(index)}
    >
      <div className="relative w-full h-full rounded-xl shadow-2xl bg-black">
        <div className="absolute inset-0 rounded-xl border border-white/10 z-20 pointer-events-none" />
        <div className="relative w-full h-full overflow-hidden rounded-xl">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.title}
              fill
              unoptimized
              className="object-cover select-none pointer-events-none"
              sizes={`${width}px`}
              draggable={false}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl bg-zinc-900">🎭</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 dark:opacity-20 pointer-events-none z-10" />
        </div>
      </div>

      {showReflection && (
        <div
          aria-hidden="true"
          className="absolute left-0 pointer-events-none overflow-hidden"
          style={{
            top: '100%',
            width,
            height: height * 0.42,
            marginTop: 1,
            transformOrigin: 'top center',
            transform: 'rotateX(12deg) translateZ(0)',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              transform: 'scaleY(-1)',
              filter: reflectionFilterId ? `url(#${reflectionFilterId})` : undefined,
              mixBlendMode: reflectionFilterId ? 'screen' : undefined,
              opacity: reflectionFilterId ? 0.55 : 0.35,
            }}
          >
            <div className="relative w-full h-full rounded-xl bg-black">
              <div className="absolute inset-0 rounded-xl border border-white/10 z-20 pointer-events-none" />
              <div className="relative w-full h-full overflow-hidden rounded-xl">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover w-full h-full"
                    sizes={`${width}px`}
                    draggable={false}
                  />
                ) : null}
              </div>
            </div>
          </div>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(to top, #000 0%, rgba(0,0,0,0.75) 40%, transparent 100%)' }}
          />
        </div>
      )}
    </motion.div>
  )
})

interface Props {
  items: CoverFlowItem[]
  itemWidth?: number
  itemHeight?: number
  stackSpacing?: number
  centerGap?: number
  rotation?: number
  onActiveChange?: (index: number) => void
  reflection?: boolean
  /** 어두운 배경 위에 놓이는지 여부. false면 제목·이동 버튼을 어두운 색으로 뒤집는다 */
  dark?: boolean
  /** 스크린리더용 이름 (예: '현재 공연', '지난 공연') */
  label?: string
  /** 자동 순환 간격(ms). 0이면 자동 재생하지 않는다. */
  autoPlayInterval?: number
}

function clamp(val: number, min: number, max: number) {
  return Math.min(Math.max(val, min), max)
}

// ── 클라이언트 전용 환경 감지 ──────────────────────────
// 서버에서는 항상 false를 주고 하이드레이션 이후 실제 값으로 바뀐다.
// 이펙트 + setState 대신 useSyncExternalStore를 쓰면 마운트 직후 불필요한 연쇄 렌더가 없다.
const MOBILE_QUERY = '(max-width: 768px), (pointer: coarse)'
const SAFARI_UA = /^((?!chrome|android).)*safari/i

const neverChanges = () => () => {}
const alwaysFalse = () => false

function subscribeMobile(onChange: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

function useIsMounted() {
  return useSyncExternalStore(neverChanges, () => true, alwaysFalse)
}

function useIsMobile() {
  return useSyncExternalStore(subscribeMobile, () => window.matchMedia(MOBILE_QUERY).matches, alwaysFalse)
}

function useIsSafari() {
  return useSyncExternalStore(neverChanges, () => SAFARI_UA.test(window.navigator.userAgent), alwaysFalse)
}

export default function CoverFlowApple({
  items,
  itemWidth = 280,
  itemHeight = 373,
  stackSpacing = 80,
  centerGap = 200,
  rotation = 50,
  onActiveChange,
  reflection = true,
  dark = true,
  label = '공연',
  autoPlayInterval = 0,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [containerWidth, setContainerWidth] = useState(0)
  const [isAutoPlayPaused, setIsAutoPlayPaused] = useState(false)
  const isMounted = useIsMounted()
  const isMobile = useIsMobile()
  const isSafari = useIsSafari()
  const containerRef = useRef<HTMLDivElement>(null)
  const instanceId = useId().replace(/:/g, 'x')
  const router = useRouter()
  // 이벤트 핸들러가 최신 인덱스를 읽기 위한 ref. 렌더 중이 아니라 인덱스를 바꾸는 시점에 함께 갱신한다
  const activeIndexRef = useRef(0)

  // 콜백을 ref에 담아둬야, 호출부가 인라인 함수를 넘겨도 핸들러 참조가 매 렌더 새로 만들어지지 않는다
  const onActiveChangeRef = useRef(onActiveChange)
  // items도 마찬가지 — 호출부가 map()으로 새 배열을 만들어 넘기므로 핸들러 의존성에 넣지 않는다
  const itemsRef = useRef(items)
  // 드래그로 끝난 포인터 조작이 클릭으로 이어져 상세 페이지로 튀는 것을 막는다
  const draggedRef = useRef(false)

  const prefersReducedMotion = useReducedMotion()
  const scrollX = useMotionValue(0)
  const springX = useSpring(scrollX, { stiffness: 150, damping: 30, mass: 1 })
  const effectiveScrollX = prefersReducedMotion ? scrollX : springX

  // 렌더가 아니라 커밋 이후에 갱신 (렌더 중 ref 쓰기 금지)
  useEffect(() => { onActiveChangeRef.current = onActiveChange })
  useEffect(() => { itemsRef.current = items })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const scale = containerWidth > 0 ? Math.min(1, (containerWidth * 0.72) / itemWidth) : 1
  const W = Math.round(itemWidth * scale)
  const H = Math.round(itemHeight * scale)
  const gap = Math.round(centerGap * scale)
  const stack = Math.round(stackSpacing * scale)

  const useReflection = reflection && isMounted && !isMobile && !isSafari
  const filterId = useReflection ? `${instanceId}-rf` : undefined
  const reflectionHeight = reflection ? H * 0.42 : 0

  // 제목·이동 버튼은 배경 밝기에 따라 색을 뒤집는다 (밝은 배경에서 흰 글씨는 보이지 않는다)
  const uiColor = dark ? '#f5f5f7' : '#1d1d1f'
  const btnBg = dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)'

  // 상태·ref·부모 콜백을 한 곳에서 함께 갱신한다
  const commitActive = useCallback((index: number) => {
    activeIndexRef.current = index
    setActiveIndex(index)
    onActiveChangeRef.current?.(index)
  }, [])

  const jumpTo = useCallback(
    (index: number) => {
      const clamped = clamp(index, 0, items.length - 1)
      commitActive(clamped)
      scrollX.set(clamped)
    },
    [commitActive, items.length, scrollX],
  )

  const onDragStart = useCallback(() => {
    setIsDragging(true)
    draggedRef.current = false
  }, [])

  const onDrag = useCallback(
    (_: unknown, info: PanInfo) => {
      scrollX.set(scrollX.get() - info.delta.x / (gap * 0.8))
    },
    [gap, scrollX],
  )

  const onDragEnd = useCallback(
    (_: unknown, info: PanInfo) => {
      setIsDragging(false)
      // 몇 px이라도 끌었으면 뒤따라오는 click은 무시한다 (탭과 구분)
      if (Math.abs(info.offset.x) > 5) draggedRef.current = true
      const projected = scrollX.get() - info.velocity.x * 0.002
      const clamped = clamp(Math.round(projected), 0, items.length - 1)
      commitActive(clamped)
      scrollX.set(clamped)
    },
    [commitActive, items.length, scrollX],
  )

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); jumpTo(activeIndexRef.current - 1) }
      if (e.key === 'ArrowRight') { e.preventDefault(); jumpTo(activeIndexRef.current + 1) }
    },
    [jumpTo],
  )

  useEffect(() => {
    if (
      autoPlayInterval <= 0 ||
      items.length < 2 ||
      isAutoPlayPaused ||
      isDragging ||
      prefersReducedMotion
    ) return

    const timer = window.setInterval(() => {
      const nextIndex = (activeIndexRef.current + 1) % itemsRef.current.length
      jumpTo(nextIndex)
    }, autoPlayInterval)

    return () => window.clearInterval(timer)
  }, [autoPlayInterval, isAutoPlayPaused, isDragging, items.length, jumpTo, prefersReducedMotion])

  // 휠 스크롤 (가로)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    let acc = 0, lastTime = Date.now(), lastJump = 0
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) return
      e.preventDefault()
      const now = Date.now()
      if (now - lastTime > 200) acc = 0
      lastTime = now
      acc += e.deltaX
      if ((acc > 100 || acc < -100) && now - lastJump > 150) {
        jumpTo(Math.round(scrollX.get()) + (acc > 0 ? 1 : -1))
        acc = 0; lastJump = now
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [jumpTo, scrollX])

  /**
   * 비활성 카드 → 중앙으로 이동, 활성(중앙) 카드 → 공연 상세로 이동.
   * 중앙 카드를 다시 눌러도 아무 일이 없으면 클릭이 먹통인 것처럼 보인다.
   */
  const handleCardClick = useCallback(
    (index: number) => {
      if (draggedRef.current) {
        draggedRef.current = false
        return
      }
      if (index !== activeIndexRef.current) {
        jumpTo(index)
        return
      }
      const slug = itemsRef.current[index]?.slug
      if (slug) router.push(`/productions/${slug}`)
    },
    [jumpTo, router],
  )

  if (items.length === 0) return null

  const canPrev = activeIndex > 0
  const canNext = activeIndex < items.length - 1

  return (
    <div className="relative w-full" style={{ height: H + reflectionHeight + 80 }}>
      {/* SVG 반사 필터 */}
      {filterId && (
        <svg aria-hidden style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
          <defs>
            <filter id={filterId} x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.018 0.065" numOctaves="3" seed="8" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" result="displaced" />
              <feGaussianBlur in="displaced" stdDeviation="0.4 1.8" />
            </filter>
          </defs>
        </svg>
      )}

      {/* 캐러셀 */}
      <motion.div
        ref={containerRef}
        className={`relative w-full focus:outline-none touch-pan-y ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{ height: H + reflectionHeight, perspective: 1000 }}
        tabIndex={0}
        onKeyDown={onKeyDown}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0}
        dragMomentum={false}
        onDragStart={onDragStart}
        onDrag={onDrag}
        onDragEnd={onDragEnd}
        onMouseEnter={() => setIsAutoPlayPaused(true)}
        onMouseLeave={() => setIsAutoPlayPaused(false)}
        onFocusCapture={() => setIsAutoPlayPaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setIsAutoPlayPaused(false)
        }}
        role="region"
        aria-label={`${label} Cover Flow`}
      >
        <div
          className="relative w-full flex items-center justify-center pointer-events-none"
          style={{ height: H, transformStyle: 'preserve-3d' }}
        >
          {items.map((item, index) => (
            <CoverFlowCard
              key={item.id}
              item={item}
              index={index}
              scrollX={effectiveScrollX}
              width={W}
              height={H}
              stackSpacing={stack}
              centerGap={gap}
              rotation={rotation}
              showReflection={reflection && isMounted}
              reflectionFilterId={filterId}
              reduceMotion={prefersReducedMotion ?? false}
              onCardClick={handleCardClick}
            />
          ))}
        </div>
      </motion.div>

      {/* 제목 + 이동 버튼 */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-6 h-[72px]">
        {/* 이전 버튼 */}
        <button
          onClick={() => jumpTo(activeIndex - 1)}
          disabled={!canPrev}
          className="w-9 h-9 rounded-full flex items-center justify-center transition hover:opacity-70 disabled:opacity-20"
          style={{ backgroundColor: btnBg, color: uiColor, fontSize: '18px' }}
          aria-label="이전"
        >‹</button>

        {/* 제목 */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="text-center"
          >
            <Link
              href={`/productions/${items[activeIndex]?.slug}`}
              className="text-base font-semibold hover:opacity-70 transition"
              style={{ color: uiColor, letterSpacing: '-0.01em' }}
              onClick={e => e.stopPropagation()}
            >
              {items[activeIndex]?.title}
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* 다음 버튼 */}
        <button
          onClick={() => jumpTo(activeIndex + 1)}
          disabled={!canNext}
          className="w-9 h-9 rounded-full flex items-center justify-center transition hover:opacity-70 disabled:opacity-20"
          style={{ backgroundColor: btnBg, color: uiColor, fontSize: '18px' }}
          aria-label="다음"
        >›</button>
      </div>
    </div>
  )
}
