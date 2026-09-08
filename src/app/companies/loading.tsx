import { colors } from '@/lib/colors'

function CompanyCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="rounded-xl mb-3" style={{ backgroundColor: colors.border, aspectRatio: '1/1' }} />
      <div className="h-4 rounded mb-2" style={{ backgroundColor: colors.border, width: '70%' }} />
      <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '50%' }} />
    </div>
  )
}

export default function CompaniesLoading() {
  return (
    <div style={{ backgroundColor: colors.background, minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* 헤더 스켈레톤 */}
        <div className="animate-pulse mb-8">
          <div className="h-8 rounded mb-2" style={{ backgroundColor: colors.border, width: '160px' }} />
          <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '280px' }} />
        </div>

        {/* 카드 그리드 스켈레톤 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <CompanyCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
