/**
 * [콘텐츠 신고]
 *
 * Google Play 는 사용자 생성 콘텐츠가 있는 앱에 **앱 안에서 신고할 수단**을 요구한다.
 * 게시글·댓글에서 바로 누를 수 있는 링크가 없으면 정책 위반이다.
 *
 * 신고 전용 테이블과 관리 화면을 새로 만드는 대신, 이미 있는 문의 폼(/contact)으로
 * 보내고 유형과 대상 링크를 미리 채워준다. 신고는 자주 일어나는 일이 아니라서
 * 지금 규모에는 이 정도가 맞다. 접수 경로가 이미 운영 중이라는 것도 이점이다.
 */

/** ContactForm 의 문의 유형 중 신고에 해당하는 값 */
export const REPORT_CONTACT_TYPE = '콘텐츠 신고'

export type ReportKind = 'post' | 'comment'

/**
 * 신고 링크를 만든다.
 *
 * `path` 는 **사이트 내부 경로**다. 전체 URL 은 폼에서 붙인다 —
 * 서버 렌더 시점에는 origin 을 알 수 없기 때문이다.
 */
export function buildReportHref(kind: ReportKind, path: string): string {
  return `/contact?${new URLSearchParams({ report: kind, ref: path })}`
}

/**
 * 쿼리로 받은 경로가 우리 사이트 내부 경로인지 확인한다.
 *
 * 이 값은 문의 본문에 '신고 대상'으로 찍혀 관리자 메일로 나간다. 검사 없이 쓰면
 * `?ref=https://...` 같은 걸 심어 우리 화면과 메일에 남의 링크를 띄울 수 있다.
 * `//` 로 시작하는 것도 프로토콜 상대 URL 이라 외부를 가리킨다.
 */
export function isInternalPath(path: string | null): path is string {
  return !!path && path.startsWith('/') && !path.startsWith('//')
}
