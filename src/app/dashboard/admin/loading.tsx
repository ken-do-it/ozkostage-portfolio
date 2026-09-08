import { colors } from '@/lib/colors'

export default function AdminDashboardLoading() {
  return (
    <div>
      <div className="animate-pulse mb-8">
        <div className="h-7 rounded mb-2" style={{ backgroundColor: colors.border, width: '180px' }} />
        <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '260px' }} />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse rounded-xl border-2 p-5" style={{ borderColor: colors.border }}>
            <div className="h-3 rounded mb-2" style={{ backgroundColor: colors.border, width: '60%' }} />
            <div className="h-8 rounded" style={{ backgroundColor: colors.border, width: '40%' }} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="animate-pulse rounded-xl border-2 p-5" style={{ borderColor: colors.border }}>
            <div className="h-5 rounded mb-4" style={{ backgroundColor: colors.border, width: '40%' }} />
            {Array.from({ length: 4 }).map((_, j) => (
              <div key={j} className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full" style={{ backgroundColor: colors.border }} />
                <div className="flex-1 h-4 rounded" style={{ backgroundColor: colors.border }} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
