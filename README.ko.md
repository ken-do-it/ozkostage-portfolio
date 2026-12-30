# OzKoStage · 호주 한인 공연과 오디션

[![자동화 테스트](https://github.com/ken-do-it/ozkostage-portfolio/actions/workflows/review-tests.yml/badge.svg?branch=main)](https://github.com/ken-do-it/ozkostage-portfolio/actions/workflows/review-tests.yml)

[실행 기록](https://github.com/ken-do-it/ozkostage-portfolio/actions/workflows/review-tests.yml) · [로컬 실행 방법](./TESTING.ko.md)

`main`에 푸시하거나 `main` 대상 풀 리퀘스트를 열거나 갱신하면 자동 실행됩니다. 수동 실행도 가능합니다. 멤버 검색과 추가 권한 8개를 메모리 DB와 Supabase 대역으로 검증합니다. 운영 인증과 전체 RLS 정책은 제외합니다.

[English](./README.md) · [테스트 8개 실행](./TESTING.ko.md) · [이기진](https://github.com/ken-do-it) · [프로젝트 사례](https://kenjustdoit.com/#/project/ozkostage) · [운영 사이트](https://ozkostage.com/) · [이력서](https://kenjustdoit.com/#/resume) · [kenjustdoitkr@gmail.com](mailto:kenjustdoitkr@gmail.com)

**개인 프로젝트 · 웹 서비스 운영 · 기획, 멤버 권한 설계와 운영**  
Next.js · TypeScript · Supabase · PostgreSQL

시드니 한인극단에서 활동한 경험을 바탕으로 기획해 운영하는 서비스입니다. 이 저장소에는 검토용 코드 사본만 있으며 운영 저장소의 전체 변경 이력은 포함되지 않습니다.

## 내가 맡은 부분

[검색 권한 SQL](https://github.com/ken-do-it/ozkostage-portfolio/blob/main/supabase/schema/public-schema.snapshot.sql#L865-L894)

극단 소속이 없는 운영자가 출연진을 찾을 때도 소속 확인을 거쳐 검색이 거절됐습니다. 검색은 관리자 역할만 확인하도록 바꾸고, 멤버 추가 시에는 요청자와 대상자의 소속을 계속 확인합니다.

2026년 8월 4일, 검색 권한을 분리한 뒤 호출 구조도 바꿨습니다. 기존에는 서버가 로그인 사용자 확인, 역할 조회, 후보 검색을 차례로 요청했습니다. 변경 후에는 검색 API가 `search_member_candidates`를 한 번 호출합니다. 함수 안에서 요청자의 역할을 확인하고 후보를 최대 5명까지 반환합니다. 호출 횟수는 코드에서 확인했으며 응답 시간 측정 기록은 없습니다.

[멤버 추가 조건](./src/app/api/company/members/route.ts#L106-L139) · 관리자의 소속이 없으면 HTTP 400, 대상자가 다른 단체 소속이면 409를 반환합니다.

[검색 API](https://github.com/ken-do-it/ozkostage-portfolio/blob/main/src/app/api/company/members/route.ts#L75-L100) · 이메일은 정확히 일치할 때만 검색하며, 결과에는 ID·이름·프로필 이미지 주소만 포함합니다.

[모바일 메뉴](https://github.com/ken-do-it/ozkostage-portfolio/blob/main/src/components/layout/MobileNavigation.tsx#L28-L60) · 목록을 스크롤하다 메뉴를 닫지 않도록 하단 메뉴와 더보기 패널을 선택했습니다. 구현과 디버깅에는 AI 도구를 폭넓게 활용했고 미리보기에서 동작을 확인했습니다.

## 개발 환경

[설치 및 기술 문서 (EN)](./PROJECT-GUIDE.md) · [공개 범위](https://github.com/ken-do-it/ozkostage-portfolio/blob/main/PUBLICATION.md)

별도 개발 환경에서 문서에 따라 설정을 마친 뒤 사용할 명령입니다. **npm ci → npm run dev**
