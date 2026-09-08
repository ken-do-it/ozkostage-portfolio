/**
 * [이벤트 주최자 — 극단이 아닌 곳]
 *
 * 한인회·공공기관·여행협회처럼 극단이 아닌 곳이 여는 행사도 올릴 수 있어야 한다.
 * 극단 드롭다운의 '기타' 항목이 이 값을 갖는다.
 *
 * **화면 안에서만 쓰는 표식이고 DB 에는 저장하지 않는다.** 이 값을 고르면
 * `company_id = null`, `host_name = <직접 입력한 이름>` 으로 저장된다.
 * 직접 입력 칸을 비우면 `host_name` 도 null 이 되고, 주최자를 아예 표시하지 않는다.
 *
 * 극단 목록의 값은 UUID 이므로 이 문자열과 겹칠 일이 없다.
 */
export const OTHER_HOST = '__other_host__'

/**
 * 이벤트에 표시할 주최자 이름을 고른다.
 *
 * 극단이 있으면 극단 이름, 없으면 직접 입력한 이름, 둘 다 없으면 빈 문자열이다.
 * 빈 문자열이면 주최자 줄을 통째로 감춘다.
 */
export function eventHostLabel(
  companyName: string | null | undefined,
  hostName: string | null | undefined,
): string {
  return companyName ?? hostName ?? ''
}
