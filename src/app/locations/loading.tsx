import { colors } from '@/lib/colors'

export default function LocationsLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-4xl mx-auto px-4 py-12">

        {/* 헤더 스켈레톤 */}
        <div className="animate-pulse text-center mb-10">
          <div className="h-8 rounded-full mx-auto mb-3" style={{ backgroundColor: colors.border, width: '200px' }} />
          <div className="h-4 rounded-full mx-auto" style={{ backgroundColor: colors.border, width: '280px' }} />
        </div>

        {/* 지역 카드 그리드 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border-2 p-5" style={{ borderColor: colors.border }}>
              <div className="h-5 rounded mb-2" style={{ backgroundColor: colors.border, width: '60%' }} />
              <div className="h-3 rounded mb-3" style={{ backgroundColor: colors.border, width: '80%' }} />
              <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '40%' }} />
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
