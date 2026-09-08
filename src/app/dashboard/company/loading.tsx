import { colors } from '@/lib/colors'

function RowSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border-2 p-4 flex items-center gap-4" style={{ borderColor: colors.border }}>
      <div className="flex-1">
        <div className="h-4 rounded mb-2" style={{ backgroundColor: colors.border, width: '50%' }} />
        <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '30%' }} />
      </div>
      <div className="h-8 w-16 rounded-lg" style={{ backgroundColor: colors.border }} />
    </div>
  )
}

export default function CompanyDashboardLoading() {
  return (
    <div>
      <div className="animate-pulse mb-8">
        <div className="h-7 rounded mb-2" style={{ backgroundColor: colors.border, width: '200px' }} />
        <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '300px' }} />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
            <div className="h-3 rounded mb-2" style={{ backgroundColor: colors.border, width: '60%' }} />
            <div className="h-7 rounded" style={{ backgroundColor: colors.border, width: '40%' }} />
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)}
      </div>
    </div>
  )
}
