import { colors } from '@/lib/colors'

export default function BookmarksLoading() {
  return (
    <div>
      <div className="animate-pulse mb-8">
        <div className="h-7 rounded mb-2" style={{ backgroundColor: colors.border, width: '160px' }} />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="animate-pulse rounded-xl border-2" style={{ borderColor: colors.border }}>
            <div className="aspect-[3/4] rounded-t-xl" style={{ backgroundColor: colors.border }} />
            <div className="p-3">
              <div className="h-4 rounded mb-1" style={{ backgroundColor: colors.border, width: '80%' }} />
              <div className="h-3 rounded" style={{ backgroundColor: colors.border, width: '50%' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
