import { colors } from '@/lib/colors'

export default function ProductionDetailLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse">

        {/* 뒤로가기 */}
        <div className="h-4 rounded mb-6" style={{ backgroundColor: colors.border, width: '120px' }} />

        <div className="flex flex-col lg:flex-row gap-8">

          {/* 왼쪽 - 포스터 + 정보 */}
          <div className="lg:w-72">
            <div className="rounded-2xl mb-4" style={{ backgroundColor: colors.border, aspectRatio: '3/4' }} />
            <div className="h-5 rounded mb-2" style={{ backgroundColor: colors.border, width: '80%' }} />
            <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '60%' }} />
          </div>

          {/* 오른쪽 - 상세 내용 */}
          <div className="flex-1">
            {/* 배지 */}
            <div className="flex gap-2 mb-4">
              <div className="h-6 rounded-full" style={{ backgroundColor: colors.border, width: '70px' }} />
              <div className="h-6 rounded-full" style={{ backgroundColor: colors.border, width: '60px' }} />
            </div>

            {/* 제목 */}
            <div className="h-8 rounded mb-2" style={{ backgroundColor: colors.border, width: '70%' }} />
            <div className="h-5 rounded mb-6" style={{ backgroundColor: colors.border, width: '40%' }} />

            {/* 정보 테이블 */}
            <div className="rounded-xl border-2 overflow-hidden mb-6" style={{ borderColor: colors.border }}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex border-b p-3 gap-4" style={{ borderColor: colors.border }}>
                  <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '80px' }} />
                  <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '150px' }} />
                </div>
              ))}
            </div>

            {/* 소개 */}
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-3 rounded" style={{ backgroundColor: colors.border, width: i % 2 === 0 ? '90%' : '100%' }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
