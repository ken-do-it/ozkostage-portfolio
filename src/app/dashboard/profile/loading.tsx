import { colors } from '@/lib/colors'

export default function ProfileLoading() {
  return (
    <div className="max-w-2xl animate-pulse">
      <div className="h-7 rounded mb-6" style={{ backgroundColor: colors.border, width: '160px' }} />
      <div className="flex items-center gap-4 mb-8">
        <div className="w-20 h-20 rounded-full" style={{ backgroundColor: colors.border }} />
        <div>
          <div className="h-5 rounded mb-2" style={{ backgroundColor: colors.border, width: '140px' }} />
          <div className="h-4 rounded" style={{ backgroundColor: colors.border, width: '100px' }} />
        </div>
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="mb-5">
          <div className="h-3 rounded mb-2" style={{ backgroundColor: colors.border, width: '80px' }} />
          <div className="h-10 rounded-lg" style={{ backgroundColor: colors.border }} />
        </div>
      ))}
    </div>
  )
}
