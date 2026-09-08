import { colors } from '@/lib/colors'

export default function ApplicationsLoading() {
  return (
    <div>
      <div className="animate-pulse mb-8">
        <div className="h-7 rounded mb-2" style={{ backgroundColor: colors.border, width: '180px' }} />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="animate-pulse rounded-xl border-2 p-4 flex items-center gap-4" style={{ borderColor: colors.border }}>
            <div className="flex-1">
              <div className="h-4 rounded mb-2" style={{ backgroundColor: colors.border, width: '60%' }} />
              <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '40%' }} />
            </div>
            <div className="h-6 w-16 rounded-full" style={{ backgroundColor: colors.border }} />
          </div>
        ))}
      </div>
    </div>
  )
}
