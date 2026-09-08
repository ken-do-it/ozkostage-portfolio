import { colors } from '@/lib/colors'

export default function CommunityLoading() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* 헤더 스켈레톤 */}
      <div className="flex items-center justify-between mb-6">
        <div className="h-8 w-32 rounded-lg animate-pulse" style={{ backgroundColor: colors.border }} />
        <div className="h-9 w-20 rounded-lg animate-pulse" style={{ backgroundColor: colors.border }} />
      </div>

      {/* 탭 스켈레톤 */}
      <div className="flex gap-2 mb-6">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="h-8 w-20 rounded-full animate-pulse" style={{ backgroundColor: colors.border }} />
        ))}
      </div>

      {/* 목록 스켈레톤 */}
      <div className="rounded-2xl border-2 overflow-hidden divide-y" style={{ borderColor: colors.border }}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
          <div key={i} className="px-5 py-4 flex items-start gap-3">
            <div className="flex-1 min-w-0 space-y-2">
              <div className="h-4 w-16 rounded animate-pulse" style={{ backgroundColor: colors.border }} />
              <div className="h-4 w-3/4 rounded animate-pulse" style={{ backgroundColor: colors.border }} />
              <div className="h-3 w-1/2 rounded animate-pulse" style={{ backgroundColor: colors.border }} />
            </div>
            <div className="flex-shrink-0 space-y-1 text-right">
              <div className="h-3 w-12 rounded animate-pulse ml-auto" style={{ backgroundColor: colors.border }} />
              <div className="h-3 w-16 rounded animate-pulse ml-auto" style={{ backgroundColor: colors.border }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
