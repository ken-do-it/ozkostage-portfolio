/**
 * [회원 연락처 조회]
 *
 * users 테이블의 email/phone은 anon·authenticated 모두에게 닫혀 있습니다.
 * 연락처는 `user_contacts` 뷰를 통해서만 읽을 수 있고, 뷰가 다음만 허용합니다.
 *   - 본인
 *   - 운영자(super_admin)
 *   - 극단 관리자 → 자기 극단 소속 멤버, 자기 극단 오디션 지원자
 *
 * 관계형 조인(`users ( id, name, email )`)으로는 가져올 수 없으므로,
 * 목록을 먼저 받고 id로 연락처를 한 번에 조회해 합칩니다.
 */
export type UserContact = { id: string; email: string | null; phone: string | null }

/**
 * Supabase 클라이언트는 서버용·브라우저용 두 종류이고 제네릭이 깊어서, 그대로 받으면
 * 타입 검사가 과도하게 커진다(TS2589). 여기서 쓰는 최소한의 모양만 요구한다.
 */
type ContactQueryable = { from: (table: string) => unknown }

type ContactBuilder = {
  select: (columns: string) => {
    in: (column: string, values: string[]) => PromiseLike<{ data: UserContact[] | null }>
  }
}

/** id 목록에 해당하는 연락처를 Map으로 돌려준다. 권한이 없는 id는 빠진 채로 온다. */
export async function fetchUserContacts(
  supabase: ContactQueryable,
  ids: (string | null | undefined)[],
): Promise<Map<string, UserContact>> {
  const unique = [...new Set(ids.filter((v): v is string => !!v))]
  if (unique.length === 0) return new Map()

  const builder = supabase.from('user_contacts') as ContactBuilder
  const { data } = await builder.select('id, email, phone').in('id', unique)
  return new Map((data ?? []).map((c) => [c.id, c]))
}
