import { colors } from '@/lib/colors'

function RowSkeleton() {
  return (
    <div className="border-2 rounded-2xl p-5 animate-pulse" style={{ borderColor: colors.border }}>
      <div className="flex gap-4">
        {/* 날짜 블록 */}
        <div className="flex-shrink-0 w-16 h-16 rounded-xl" style={{ backgroundColor: colors.border }} />
        {/* 내용 */}
        <div className="flex-1 space-y-2">
          <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '60%' }} />
          <div className="h-5 rounded" style={{ backgroundColor: colors.border, width: '80%' }} />
          <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '45%' }} />
        </div>
      </div>
    </div>
  )
}

export default function EventsLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* 헤더 스켈레톤 */}
        <div className="text-center mb-10 animate-pulse">
          <div className="h-8 rounded-full mx-auto mb-3" style={{ backgroundColor: colors.border, width: '180px' }} />
          <div className="h-4 rounded-full mx-auto" style={{ backgroundColor: colors.border, width: '260px' }} />
        </div>

        {/* 필터 탭 스켈레톤 */}
        <div className="flex gap-2 mb-6 animate-pulse">
          {[80, 70, 80].map((w, i) => (
            <div key={i} className="h-8 rounded-full" style={{ backgroundColor: colors.border, width: `${w}px` }} />
          ))}
        </div>

        {/* 이벤트 목록 스켈레톤 */}
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <RowSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
