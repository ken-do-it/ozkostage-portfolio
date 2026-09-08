import { colors } from '@/lib/colors'

function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
      <div className="h-32 rounded-lg mb-3" style={{ backgroundColor: colors.border }} />
      <div className="h-4 rounded mb-2" style={{ backgroundColor: colors.border, width: '70%' }} />
      <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '50%' }} />
    </div>
  )
}

export default function HomeLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto px-4 py-10">

        {/* 히어로 스켈레톤 */}
        <div className="animate-pulse text-center mb-12">
          <div className="h-10 rounded-full mx-auto mb-4" style={{ backgroundColor: colors.border, width: '320px' }} />
          <div className="h-5 rounded-full mx-auto mb-2" style={{ backgroundColor: colors.border, width: '240px' }} />
          <div className="h-5 rounded-full mx-auto" style={{ backgroundColor: colors.border, width: '200px' }} />
        </div>

        {/* 섹션 제목 */}
        <div className="animate-pulse mb-4">
          <div className="h-6 rounded" style={{ backgroundColor: colors.border, width: '160px' }} />
        </div>

        {/* 카드 그리드 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-12">
          {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>

        {/* 섹션 제목 */}
        <div className="animate-pulse mb-4">
          <div className="h-6 rounded" style={{ backgroundColor: colors.border, width: '160px' }} />
        </div>

        {/* 카드 그리드 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>

      </div>
    </div>
  )
}
