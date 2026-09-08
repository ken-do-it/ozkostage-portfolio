import { colors } from '@/lib/colors'

function AuditionCardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
      <div className="h-4 rounded mb-2" style={{ backgroundColor: colors.border, width: '70%' }} />
      <div className="h-3 rounded mb-3" style={{ backgroundColor: colors.border, width: '40%' }} />
      <div className="flex gap-2">
        <div className="h-5 rounded-full" style={{ backgroundColor: colors.border, width: '60px' }} />
        <div className="h-5 rounded-full" style={{ backgroundColor: colors.border, width: '50px' }} />
      </div>
    </div>
  )
}

export default function AuditionsLoading() {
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
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-9 rounded-full" style={{ backgroundColor: colors.border, width: '80px' }} />
          ))}
        </div>

        {/* 카드 목록 스켈레톤 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <AuditionCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
