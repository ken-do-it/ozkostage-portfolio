import { colors } from '@/lib/colors'

export default function PostDetailLoading() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* 뒤로가기 */}
      <div className="h-4 w-24 rounded animate-pulse mb-6" style={{ backgroundColor: colors.border }} />

      {/* 게시글 본문 스켈레톤 */}
      <div className="rounded-2xl border-2 p-6 mb-6" style={{ borderColor: colors.border }}>
        <div className="h-5 w-20 rounded-full animate-pulse mb-3" style={{ backgroundColor: colors.border }} />
        <div className="h-7 w-3/4 rounded animate-pulse mb-4" style={{ backgroundColor: colors.border }} />
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full animate-pulse" style={{ backgroundColor: colors.border }} />
            <div className="h-4 w-20 rounded animate-pulse" style={{ backgroundColor: colors.border }} />
          </div>
          <div className="h-3 w-32 rounded animate-pulse" style={{ backgroundColor: colors.border }} />
        </div>
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-4 rounded animate-pulse" style={{ backgroundColor: colors.border, width: i % 2 === 0 ? '85%' : '100%' }} />
          ))}
        </div>
      </div>

      {/* 댓글 스켈레톤 */}
      <div className="h-6 w-24 rounded animate-pulse mb-4" style={{ backgroundColor: colors.border }} />
      <div className="flex gap-2 mb-6">
        <div className="flex-1 h-11 rounded-lg animate-pulse" style={{ backgroundColor: colors.border }} />
        <div className="h-11 w-16 rounded-lg animate-pulse" style={{ backgroundColor: colors.border }} />
      </div>
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="rounded-xl border-2 p-4" style={{ borderColor: colors.border }}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full animate-pulse" style={{ backgroundColor: colors.border }} />
              <div className="h-4 w-20 rounded animate-pulse" style={{ backgroundColor: colors.border }} />
            </div>
            <div className="h-4 w-2/3 rounded animate-pulse" style={{ backgroundColor: colors.border }} />
          </div>
        ))}
      </div>
    </div>
  )
}
