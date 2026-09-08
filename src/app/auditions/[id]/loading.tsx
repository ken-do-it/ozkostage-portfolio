import { colors } from '@/lib/colors'

export default function AuditionDetailLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse">

        {/* 뒤로가기 */}
        <div className="h-4 rounded mb-6" style={{ backgroundColor: colors.border, width: '120px' }} />

        <div className="flex flex-col lg:flex-row gap-8">

          {/* 왼쪽 - 공고 내용 */}
          <div className="flex-1">
            <div className="h-4 rounded mb-3" style={{ backgroundColor: colors.border, width: '100px' }} />
            <div className="h-8 rounded mb-2" style={{ backgroundColor: colors.border, width: '80%' }} />

            {/* 배지 */}
            <div className="flex gap-2 mb-6">
              <div className="h-6 rounded-full" style={{ backgroundColor: colors.border, width: '80px' }} />
              <div className="h-6 rounded-full" style={{ backgroundColor: colors.border, width: '60px' }} />
            </div>

            {/* 날짜 테이블 */}
            <div className="rounded-xl border-2 overflow-hidden mb-6" style={{ borderColor: colors.border }}>
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex border-b p-3 gap-4" style={{ borderColor: colors.border }}>
                  <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '80px' }} />
                  <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '120px' }} />
                </div>
              ))}
            </div>

            {/* 공고 내용 */}
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-3 rounded" style={{ backgroundColor: colors.border, width: i % 3 === 0 ? '70%' : '100%' }} />
              ))}
            </div>
          </div>

          {/* 오른쪽 - 지원 카드 */}
          <div className="lg:w-80">
            <div className="rounded-xl border-2 p-6" style={{ borderColor: colors.border }}>
              <div className="h-5 rounded mb-4" style={{ backgroundColor: colors.border, width: '60%' }} />
              <div className="h-24 rounded-lg mb-4" style={{ backgroundColor: colors.border }} />
              <div className="h-10 rounded-xl" style={{ backgroundColor: colors.border }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
