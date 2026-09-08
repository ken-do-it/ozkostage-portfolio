/**
 * [신고 링크]
 *
 * 게시글·댓글 옆에 붙는 작은 링크. 누르면 문의 폼이 '콘텐츠 신고' 유형과
 * 대상 링크가 채워진 채로 열린다. 자세한 배경은 `src/lib/report.ts` 참고.
 *
 * 눈에 띄게 만들지 않는다 — 늘 보이되 본문을 방해하지 않는 정도면 충분하다.
 */
import Link from 'next/link'
import { colors } from '@/lib/colors'
import { buildReportHref, type ReportKind } from '@/lib/report'

interface Props {
  kind: ReportKind
  /** 신고 대상의 사이트 내부 경로 (예: /community/abc#comment-def) */
  path: string
  label: string
}

export default function ReportLink({ kind, path, label }: Props) {
  return (
    <Link
      href={buildReportHref(kind, path)}
      className="text-xs hover:opacity-70 transition whitespace-nowrap"
      style={{ color: colors.blackLight }}>
      🚩 {label}
    </Link>
  )
}
