import Link from 'next/link'
import { colors } from '@/lib/colors'

interface Props {
  currentPage: number
  totalPages: number
  buildHref: (page: number) => string
}

export default function Pagination({ currentPage, totalPages, buildHref }: Props) {
  if (totalPages <= 1) return null

  // 표시할 페이지 번호 목록 — 현재 ±2 범위 + 첫/마지막 페이지
  const pages: (number | 'ellipsis')[] = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== 'ellipsis') {
      pages.push('ellipsis')
    }
  }

  const btnBase = 'inline-flex items-center justify-center w-9 h-9 rounded-lg text-sm font-medium transition hover:opacity-80 border-2'

  return (
    <div className="flex items-center justify-center gap-1.5 mt-10">
      {/* 이전 */}
      {currentPage > 1 ? (
        <Link href={buildHref(currentPage - 1)}
          className={btnBase}
          style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
          ‹
        </Link>
      ) : (
        <span className={`${btnBase} opacity-30 cursor-not-allowed`}
          style={{ borderColor: colors.border, color: colors.blackLight, backgroundColor: colors.background }}>
          ‹
        </span>
      )}

      {/* 페이지 번호 */}
      {pages.map((p, idx) =>
        p === 'ellipsis' ? (
          <span key={`ellipsis-${idx}`} className="w-9 text-center text-sm"
            style={{ color: colors.blackLight }}>
            …
          </span>
        ) : (
          <Link key={p} href={buildHref(p)}
            className={btnBase}
            style={{
              borderColor: p === currentPage ? colors.green : colors.border,
              backgroundColor: p === currentPage ? colors.green : colors.background,
              color: p === currentPage ? '#fff' : colors.black,
            }}>
            {p}
          </Link>
        )
      )}

      {/* 다음 */}
      {currentPage < totalPages ? (
        <Link href={buildHref(currentPage + 1)}
          className={btnBase}
          style={{ borderColor: colors.border, color: colors.black, backgroundColor: colors.background }}>
          ›
        </Link>
      ) : (
        <span className={`${btnBase} opacity-30 cursor-not-allowed`}
          style={{ borderColor: colors.border, color: colors.blackLight, backgroundColor: colors.background }}>
          ›
        </span>
      )}
    </div>
  )
}
