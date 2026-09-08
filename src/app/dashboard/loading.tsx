import { colors } from '@/lib/colors'

export default function DashboardLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-5xl mx-auto px-4 py-10">

        {/* 인사말 스켈레톤 */}
        <div className="animate-pulse mb-8">
          <div className="h-8 rounded mb-2" style={{ backgroundColor: colors.border, width: '240px' }} />
          <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '180px' }} />
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border-2 p-5" style={{ borderColor: colors.border }}>
              <div className="h-4 rounded mb-3" style={{ backgroundColor: colors.border, width: '60%' }} />
              <div className="h-8 rounded" style={{ backgroundColor: colors.border, width: '40%' }} />
            </div>
          ))}
        </div>

        {/* 메뉴 목록 */}
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl border-2 p-4 flex items-center gap-4" style={{ borderColor: colors.border }}>
              <div className="w-10 h-10 rounded-full" style={{ backgroundColor: colors.border }} />
              <div className="flex-1">
                <div className="h-4 rounded mb-1" style={{ backgroundColor: colors.border, width: '40%' }} />
                <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '60%' }} />
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
