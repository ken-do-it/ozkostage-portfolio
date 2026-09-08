import { colors } from '@/lib/colors'

export default function CompanyDetailLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse">

        {/* 뒤로가기 */}
        <div className="h-4 rounded mb-6" style={{ backgroundColor: colors.border, width: '120px' }} />

        {/* 극단 헤더 */}
        <div className="flex items-center gap-6 mb-8">
          <div className="rounded-full flex-shrink-0" style={{ backgroundColor: colors.border, width: '80px', height: '80px' }} />
          <div>
            <div className="h-7 rounded mb-2" style={{ backgroundColor: colors.border, width: '200px' }} />
            <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '140px' }} />
          </div>
        </div>

        {/* 소개 */}
        <div className="space-y-2 mb-10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-3 rounded" style={{ backgroundColor: colors.border, width: i === 3 ? '60%' : '100%' }} />
          ))}
        </div>

        {/* 공연 목록 */}
        <div className="h-6 rounded mb-4" style={{ backgroundColor: colors.border, width: '100px' }} />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
          {[1, 2, 3].map((i) => (
            <div key={i}>
              <div className="rounded-xl mb-2" style={{ backgroundColor: colors.border, aspectRatio: '3/4' }} />
              <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '80%' }} />
            </div>
          ))}
        </div>

        {/* 오디션 목록 */}
        <div className="h-6 rounded mb-4" style={{ backgroundColor: colors.border, width: '120px' }} />
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
              <div className="h-4 rounded mb-2" style={{ backgroundColor: colors.border, width: '60%' }} />
              <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '40%' }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
