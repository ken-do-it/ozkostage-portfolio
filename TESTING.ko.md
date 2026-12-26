# OzKoStage · 자동화 테스트 8개

[English](./TESTING.md)

프로젝트를 만들고 나서 코드 검토용으로 추가한 회귀 테스트입니다. Windows에서 아래 공개 코드에 테스트 파일을 추가해 실행했습니다. 첫 설치에는 인터넷이 필요합니다. 운영 키, 개인 데이터, .env 파일은 필요 없습니다.

검증한 소스 · [4981f07](https://github.com/ken-do-it/ozkostage-portfolio/tree/4981f07c14c4b37884cb38c732de6cdce9e6038c)  
Node.js 24.2.0 · npm 11.6.2  
테스트 코드 · [review-tests/member-permissions.test.cjs](./review-tests/member-permissions.test.cjs)

## 저장소 최상위에서 실행

현재 폴더에 review-tests 폴더와 위 테스트 파일이 있는지 확인하세요.

~~~sh
npm --prefix review-tests ci --ignore-scripts --no-audit --no-fund
npm --prefix review-tests test
~~~

성공 기준 · **pass 8 · fail 0** · 종료 코드 0. 테스트 수가 예상보다 적거나 건너뛴 항목이 있으면 결과를 다시 확인하세요.

## 확인할 동작

- 일반 사용자와 프로필이 없는 계정의 검색 거부, 두 관리자 역할의 검색 범위, 이메일 정확 일치와 응답 필드를 확인합니다. (3)
- 멤버 추가 요청에서 미로그인 401, 일반 사용자 403, 극단 없는 관리자 400, 타 극단 멤버 409, 미소속 멤버 200을 확인합니다. 성공 시 요청 본문의 극단 대신 호출자 소속으로 저장하는지 검사합니다. (5)

## 검증 범위

PGlite 메모리 DB에 공개 스키마의 검색 함수만 불러옵니다. 가상 사용자와 auth.uid() 대역을 사용합니다. 실제 Next.js POST 핸들러는 Supabase 클라이언트 대역으로 실행합니다. 운영 인증, 전체 RLS 정책, 배포 환경은 검증하지 않습니다.

## 실행이 안 될 때

모듈을 찾지 못하면 첫 줄을 다시 실행하세요. 테스트 의존성은 review-tests 아래에만 설치합니다.

실패하면 첫 실패 항목과 예상값·실제값을 비교하고 위 소스 버전과 일치하는지 확인하세요.
