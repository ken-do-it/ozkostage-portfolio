import { colors } from '@/lib/colors'

export default function ArtistDetailLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">

        {/* 뒤로가기 */}
        <div className="h-4 rounded mb-6" style={{ backgroundColor: colors.border, width: '120px' }} />

        {/* 프로필 헤더 */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
          <div className="rounded-full flex-shrink-0" style={{ backgroundColor: colors.border, width: '120px', height: '120px' }} />
          <div className="flex-1 text-center sm:text-left">
            <div className="h-7 rounded mb-2 mx-auto sm:mx-0" style={{ backgroundColor: colors.border, width: '180px' }} />
            <div className="h-4 rounded mb-3 mx-auto sm:mx-0" style={{ backgroundColor: colors.border, width: '120px' }} />
            {/* 전문 분야 배지 */}
            <div className="flex gap-2 flex-wrap justify-center sm:justify-start">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-6 rounded-full" style={{ backgroundColor: colors.border, width: '60px' }} />
              ))}
            </div>
          </div>
        </div>

        {/* 소개 */}
        <div className="space-y-2 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-3 rounded" style={{ backgroundColor: colors.border, width: i === 4 ? '50%' : '100%' }} />
          ))}
        </div>

        {/* 출연 이력 */}
        <div className="h-6 rounded mb-4" style={{ backgroundColor: colors.border, width: '100px' }} />
        <div className="space-y-3 mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
              <div className="h-4 rounded mb-1" style={{ backgroundColor: colors.border, width: '60%' }} />
              <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '40%' }} />
            </div>
          ))}
        </div>

        {/* 포트폴리오 */}
        <div className="h-6 rounded mb-4" style={{ backgroundColor: colors.border, width: '100px' }} />
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl" style={{ backgroundColor: colors.border, aspectRatio: '1/1' }} />
          ))}
        </div>
      </div>
    </div>
  )
}
