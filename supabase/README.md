# Supabase 마이그레이션 기록

`migrations/`의 파일들은 프로덕션 프로젝트(`ozkostage`, ref `[production-project-omitted]`)에
적용된 마이그레이션을 그대로 옮겨 적은 것입니다. 파일명은 DB의
`supabase_migrations.schema_migrations` 버전과 1:1로 대응합니다.

## ⚠️ 이 디렉터리만으로는 스키마를 재현할 수 없습니다

대부분의 스키마 — 테이블, 초기 RLS 정책, 함수(`is_super_admin`, `handle_new_user`,
`increment_post_view`, `rls_auto_enable`), 스토리지 버킷 — 는 Supabase 대시보드에서
직접 만들어졌고 마이그레이션으로 남아있지 않습니다. 여기 있는 파일은 그 이후에
적용된 변경분의 **기록**이지 전체 스키마 정의가 아닙니다.

새 환경을 만들 때는 대시보드에서 기존 프로젝트를 복제하거나 `pg_dump`로 스키마를
받은 뒤, 이 마이그레이션들이 이미 반영되어 있는지 확인하세요.

### 운영 스키마 기준 스냅샷

`schema/public-schema.snapshot.sql`은 2026-08-25 현재 운영 프로젝트의 `public`
스키마를 읽기 전용으로 추출한 기준 파일입니다. 테이블, 제약조건, 인덱스, 함수, 뷰,
트리거, RLS 정책과 명시적 API 역할 권한을 포함하지만 다음은 포함하지 않습니다.

- 운영 데이터와 개인정보
- `auth` 사용자 및 세션
- Storage 객체와 버킷 데이터
- API 키와 환경변수

이 파일은 운영 DB에 적용하는 마이그레이션이 아니라, 실제 구조와 코드의 차이를
검토하고 향후 초기 마이그레이션을 정리하기 위한 스냅샷입니다. 기존 변경 마이그레이션보다
나중 시점의 완성 상태이므로 현재 `migrations/`에 그대로 섞어 실행하면 안 됩니다.

### 자동 생성 TypeScript 타입

`src/types/database.generated.ts`는 운영 `public` 스키마에서 생성한 Supabase 타입입니다.
브라우저·서버·관리자 클라이언트가 모두 이 타입을 사용하므로 존재하지 않는 컬럼,
필수 INSERT 값 누락, nullable 값의 잘못된 가정을 TypeScript 검사에서 발견할 수 있습니다.

스키마를 변경한 뒤에는 Supabase MCP의 TypeScript 타입 생성 기능을 사용하거나, CLI가
설치되고 프로젝트가 연결된 환경에서 아래 명령으로 다시 생성하세요.

```bash
supabase gen types typescript --linked --schema public > src/types/database.generated.ts
npx tsc --noEmit
```

생성 파일은 직접 수정하지 말고, 필요한 조인·화면 전용 타입은 기존
`src/types/db.ts`처럼 별도 파일에 정의합니다.

## 코드만 봐서는 알 수 없는 DB 동작

애플리케이션 코드가 의존하지만 리포지토리에서는 보이지 않는 것들입니다.

**`users` 테이블의 `enforce_privileged_user_columns` 트리거**
(`20260802051826`)

`role`과 `company_id`는 이 트리거를 통과해야만 바뀝니다. 운영자(super_admin)이거나
JWT가 없는 호출(service role, 즉 서버 라우트)만 허용되고, 그 외에는 `42501`로
거부됩니다. 이 트리거가 없으면 `users_update_own` 정책이 `WITH CHECK` 없이
`USING (auth.uid() = id)`만 갖고 있어 **로그인한 누구나 자기 role을 super_admin으로
바꿀 수 있습니다.**

이 때문에 다음 코드가 성립합니다:

- `src/app/api/company/members/route.ts` — 멤버의 `company_id`를 바꾸므로 반드시
  service role로 실행되어야 합니다. 브라우저에서 직접 update하면 실패합니다.
- `src/app/api/company-applications/[id]/route.ts` — 승인 시 `role`을 바꾸므로 동일합니다.

**`users`의 연락처는 익명에게 공개되지 않는다** (`20260803030427`, `20260803031455`)

`anon`은 `users`에서 `email`·`phone`을 읽을 수 없습니다. 이전에는 공개 조회 정책이
`USING (true)`이고 전체 컬럼 권한이 열려 있어, 브라우저 번들에 포함된 anon 키만으로
전 회원의 이메일을 REST로 덤프할 수 있었습니다.

`artist_contacts` 뷰는 공개 프로필 연락처를 사이트 화면에 표시하기 위해 만들었지만,
anon 키로 공개 아티스트 전원의 연락처를 한 번에 조회할 수 있었습니다. 이후 마이그레이션에서
뷰를 제거하고, 아티스트 상세 서버 컴포넌트가 공개 여부를 다시 확인한 뒤 한 사람의 연락처만
서버 전용 클라이언트로 조회하도록 바꿨습니다. 사이트의 공개 프로필 연락처 표시는 유지되지만
Supabase REST API를 통한 일괄 조회는 허용하지 않습니다.

익명 사용자의 `users` 조회도 공개 화면에서 꼭 필요한 `id`, `name`, `profile_image_url`,
`is_artist_public` 네 컬럼으로 제한했습니다. 역할, 소속 극단, 소개, SNS, 가입·수정 시각,
포트폴리오와 전문 분야는 공개 아티스트·극단 페이지의 서버 컴포넌트만 필요한 조건을 확인한
뒤 조회합니다.

**연락처는 `user_contacts` 뷰로만 읽는다** (`20260803032727`, `20260803033846`)

`anon`과 `authenticated` **양쪽 모두** `users`의 `email`·`phone`을 읽을 수 없습니다.
연락처가 필요하면 `user_contacts` 뷰를 조회하세요. 뷰가 다음만 통과시킵니다.

- 본인
- 운영자(super_admin)
- 극단 관리자 → 자기 극단 소속 멤버, 자기 극단 오디션 지원자

<!-- -->

> **뷰의 WHERE 절이 유일한 접근 통제입니다.** `security_invoker`를 켜지 않아 소유자
> 권한으로 실행되므로 `users`의 RLS가 적용되지 않습니다. 뷰를 수정하면 각 역할로
> 반드시 재검증하세요.

관계형 조인(`users ( id, name, email )`)으로는 연락처를 가져올 수 없습니다.
목록을 먼저 받고 `src/lib/userContacts.ts`의 `fetchUserContacts()`로 합치세요.

이메일로 사람을 찾는 기능은 `GET /api/company/members?q=` 에만 있고 **정확히 일치할
때만** 검색됩니다. 부분 일치를 열어두면 특정 이메일의 가입 여부를 캐낼 수 있습니다.

**`posts` / `post_comments`는 수정 가능한 컬럼이 제한되어 있다**
(`20260802063721`, `20260802063824`)

`authenticated`의 테이블 UPDATE 권한을 회수하고 필요한 컬럼만 다시 부여했습니다.

| 테이블 | authenticated가 UPDATE 가능한 컬럼 |
|---|---|
| `posts` | `category`, `title`, `content`, `updated_at` |
| `post_comments` | `content` |

RLS의 `WITH CHECK`는 OLD 값을 참조할 수 없어 "이 컬럼만 잠근다"를 표현할 수 없기 때문에
권한으로 처리했습니다. 따라서 `is_pinned`, `view_count`, `is_deleted`, `post_id`,
`author_id`를 다루는 기능을 새로 만들 때는 **브라우저에서 직접 update하면 안 되고**
service role 라우트를 거쳐야 합니다. 기존 경로:

- 글·댓글 삭제 → `src/app/api/posts/[id]/route.ts`, `src/app/api/community/comments/route.ts`
- 조회수 증가 → `increment_post_view()` (SECURITY DEFINER)

> Postgres 주의: 테이블 전체 UPDATE 권한이 남아 있으면 `revoke update (col)`은
> 무시됩니다. 반드시 테이블 권한을 회수한 뒤 허용 컬럼을 grant 하세요.
> (`20260802063557`이 이 함정에 걸려 효과가 없었고 `20260802063721`에서 고쳤습니다.)

**스토리지 버킷은 목록 조회가 막혀 있고 업로드 권한이 제한된다**
(`20260802065839`)

- 공개 URL(`/storage/v1/object/public/...`) 서빙은 RLS를 타지 않으므로 그대로 동작합니다.
  대신 `list()`는 익명·일반 사용자 모두 빈 결과를 받습니다. 관리 화면에서 파일 목록이
  필요해지면 service role 라우트를 거쳐야 합니다.
- `companies` / `productions` 버킷 업로드는 `company_admin`·`super_admin`만 가능합니다.
- `user-media` 삭제는 `owner_id = auth.uid()`인 파일만 가능합니다.

**`link_clicks`는 service role로만 쓸 수 있다** (`20260802063145`)

`anon`/`authenticated`의 INSERT·UPDATE·DELETE 권한을 회수했습니다. 클릭 기록은
`src/app/api/track/route.ts`가 service role로 남기며, 브라우저나 anon key로
직접 삽입하려 하면 실패합니다. `authenticated`의 SELECT는 대시보드 집계에
필요하므로 유지되어 있습니다.

`20260825055408`부터 동일 브라우저가 같은 공연의 예매 링크를 10분 안에 반복 클릭하면
이동은 그대로 허용하되 통계에는 한 번만 기록합니다. 같은 네트워크에서 분당 60회를 넘는
자동화 요청도 통계 기록만 제외합니다. 원시 IP와 User-Agent는 저장하지 않고 서버 HMAC
해시만 저장하며, `tests/tracking_rate_limit.sql`로 중복·상한·RPC 권한을 검증합니다.

**공개 콘텐츠 RLS는 읽기와 관리를 분리한다** (`20260825060924`)

`productions`, `companies`, `events`, `auditions`는 익명 공개 읽기, 로그인 사용자 읽기,
관리자 INSERT·UPDATE·DELETE 정책을 각각 하나씩 둡니다. 이전의 `FOR ALL` 정책과 중복
공개 SELECT 정책을 제거해 같은 요청에서 여러 정책을 반복 평가하지 않습니다. 공개 행,
자기 극단 비공개 행, 운영자 전체 관리 범위는 그대로 유지되며 `tests/rls_permissions.sql`이
정책 수와 역할별 실제 접근을 함께 검사합니다.

## 새 마이그레이션 추가

CLI를 쓰지 않고 대시보드나 MCP로 적용하고 있으므로, 적용 후 같은 SQL을
`migrations/<version>_<name>.sql`로 남겨 주세요. 버전 문자열은 아래로 확인합니다.

```sql
select version, name from supabase_migrations.schema_migrations order by version;
```

## 권한 회귀 테스트

`tests/rls_permissions.sql` 전체를 SQL Editor에 붙여넣고 실행하면 케이스별
PASS/FAIL 표가 나온다. 데이터는 남기지 않는다. **권한이나 정책을 건드린 뒤에는
반드시 돌려보고, FAIL이 하나라도 있으면 배포하지 않는다.**

검증 대상은 실제로 조용히 깨진 적이 있는 것들이다 — 연락처 컬럼 GRANT,
`artist_contacts`/`user_contacts` 뷰의 owner 권한, `users.role`/`company_id`
상승 차단, 극단 경계, 익명 공개 콘텐츠 조회와 비공개 행 차단이다. 테스트 자체가 살아 있는지 확인하는 음성 대조 절차도
파일 하단 주석에 있다.

공개 화면은 앱을 실행한 상태에서 다음 명령으로 별도 확인한다. 홈·공연·극단·이벤트·
오디션 목록과, 데이터가 존재하는 각 상세 화면이 로그인 리디렉션 없이 열리는지 검사한다.

```bash
npm run test:public
# 배포된 환경 검사
npm run test:public -- https://ozkostage.com
```

## 알려진 미해결 항목

- **Auth의 유출 비밀번호 보호(HaveIBeenPwned)가 비활성** — **Pro 플랜 이상에서만
  제공된다.** 현재 조직(`ken-do-it Org`)은 free라 켤 수 없고, advisor 경고
  `auth_leaked_password_protection`은 계속 뜬다. 유료 전환 시 대시보드
  Authentication → Sign In / Providers → `Email` 프로바이더를 펼쳐서 켠다.
  (같은 화면에 최소 길이·필수 문자 설정이 있다. 최소 길이는 8자로 맞춰져 있으며,
  코드 쪽 검증과 반드시 같은 값을 유지해야 한다 — `src/lib/validation.ts`,
  `src/app/signup/page.tsx`, `src/app/reset-password/page.tsx`,
  `src/app/dashboard/profile/page.tsx`)
- `is_super_admin()`과 `increment_post_view()`는 anon/authenticated가 rpc로 호출할 수 있다.
  전자는 RLS 정책이 호출자 권한으로 실행하므로 회수하면 정책이 깨지고, 후자는 조회수
  증가에 의도적으로 열려 있다. advisor 경고가 남지만 의도된 상태다.
- `theatre-platform` 버킷이 비어 있고 정책도 없다(미사용으로 보임) — 정리 대상
- **`public.users` 행만 지우면 `auth.users` 계정은 남는다.** 그 계정은 로그인이
  성공하고(세션 발급) 화면만 로그아웃처럼 보인다. 사용자를 지울 때는 대시보드
  Authentication → Users 에서 지워야 양쪽이 함께 정리된다. 로그인 화면은
  프로필이 없으면 로그아웃 처리하지만(`src/app/login/page.tsx`), 고아 계정 자체를
  없애는 건 아니다.
- `users_insert_own` 정책은 앱에서 쓰지 않는다(클라이언트가 users 에 INSERT 하는
  곳이 없다). 지우면 표면이 줄지만, `handle_new_user` 가 RLS 를 우회하는지 먼저
  확인해야 한다 — 잘못 지우면 가입이 통째로 막힌다. 권한 컬럼은
  `20260803085507` 트리거로 이미 막혀 있다.
- `posts_pin_admin` 정책은 super_admin에게 모든 글에 대한 무제한 UPDATE를 준다.
  컬럼 권한(`20260802063721`)으로 실질 범위는 좁혀졌지만 정책 자체는 여전히 광범위하다
