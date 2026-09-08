import { colors } from '@/lib/colors'

function CardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="rounded-xl mb-3" style={{ backgroundColor: colors.border, aspectRatio: '3/4' }} />
      <div className="h-4 rounded mb-2" style={{ backgroundColor: colors.border, width: '80%' }} />
      <div className="h-3 rounded mb-1" style={{ backgroundColor: colors.border, width: '60%' }} />
      <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '40%' }} />
    </div>
  )
}

export default function ProductionsLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* 헤더 스켈레톤 */}
        <div className="animate-pulse mb-8">
          <div className="h-8 rounded mb-2" style={{ backgroundColor: colors.border, width: '200px' }} />
          <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '300px' }} />
        </div>

        {/* 필터 스켈레톤 */}
        <div className="animate-pulse flex gap-2 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 rounded-full" style={{ backgroundColor: colors.border, width: '80px' }} />
          ))}
        </div>

        {/* 카드 그리드 스켈레톤 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
