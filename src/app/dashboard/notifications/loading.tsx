import { colors } from '@/lib/colors'

export default function NotificationsLoading() {
  return (
    <div>
      <div className="animate-pulse mb-8">
        <div className="h-7 rounded mb-2" style={{ backgroundColor: colors.border, width: '120px' }} />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="animate-pulse rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
            <div className="h-4 rounded mb-2" style={{ backgroundColor: colors.border, width: '70%' }} />
            <div className="h-3 rounded mb-1" style={{ backgroundColor: colors.border, width: '90%' }} />
            <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '30%' }} />
          </div>
        ))}
      </div>
    </div>
  )
}
