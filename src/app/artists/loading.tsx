import { colors } from '@/lib/colors'

function ArtistCardSkeleton() {
  return (
    <div className="animate-pulse text-center">
      <div className="rounded-full mx-auto mb-3" style={{ backgroundColor: colors.border, width: '80px', height: '80px' }} />
      <div className="h-4 rounded mb-2 mx-auto" style={{ backgroundColor: colors.border, width: '70%' }} />
      <div className="h-3 rounded mx-auto" style={{ backgroundColor: colors.border, width: '50%' }} />
    </div>
  )
}

export default function ArtistsLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* 헤더 스켈레톤 */}
        <div className="animate-pulse mb-8">
          <div className="h-8 rounded mb-2" style={{ backgroundColor: colors.border, width: '200px' }} />
          <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '300px' }} />
        </div>

        {/* 필터 스켈레톤 */}
        <div className="animate-pulse flex gap-2 mb-8 flex-wrap">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-8 rounded-full" style={{ backgroundColor: colors.border, width: '70px' }} />
          ))}
        </div>

        {/* 아티스트 그리드 스켈레톤 */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <ArtistCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
