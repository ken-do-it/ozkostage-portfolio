# OzKoStage · 호주 한인 연극 플랫폼

[이기진 · Kijin Lee](https://github.com/ken-do-it) · [한국어 포트폴리오](https://kenjustdoit.com/#/project/ozkostage) · [English portfolio](https://kenjustdoit.com/en/#/project/ozkostage)

## 모바일에서 공연을 찾는 동선 · Finding a show on mobile

시드니에서 한인극단 활동을 하며 접한 공연과 오디션 정보를 한곳에 모으는 개인 프로젝트입니다. 주요 화면은 하단에 두고 나머지 메뉴는 패널로 열도록 정했습니다. 미리보기에서 확인한 뒤 반영을 요청했고, 이후 레이아웃 문제를 다시 보고했습니다.

I built this project around my experience in Sydney’s Korean theatre community. I chose visible destinations in the bottom bar over relying on swipe gestures. I reviewed a preview before release and reported a layout regression afterwards. ChatGPT, Claude and Codex contributed substantially to implementation and debugging. My role included defining the behaviour and checking the results.

| 코드 · Code | 확인할 내용 · What to look for |
| --- | --- |
| [MobileNavigation](src/components/layout/MobileNavigation.tsx#L28) | 메뉴를 열고 닫을 때 스크롤과 키 입력을 어떻게 처리하는지 확인할 수 있습니다. Follow the panel state, scroll lock and Escape handler. |
| [Next.js route](src/app/api/company/members/route.ts#L75-L100) → [PostgreSQL function](supabase/schema/public-schema.snapshot.sql#L865-L894) | 검색 권한과 결과 범위는 DB 함수에서 확인합니다. The function checks the caller’s role, requires an exact email match and returns no email address. |

[운영 사이트 · Live site](https://ozkostage.com/) · [공개 범위 · Snapshot scope](PUBLICATION.md)

아래 설치 안내는 공개용 소스 기준입니다. 운영 서비스와 동일한 환경을 포함하지 않습니다. The setup below covers a curated snapshot with separate development configuration.
## 구현과 확인 · Implementation and review

ChatGPT, Claude, Codex가 구현과 디버깅에 상당 부분 참여했습니다. 저는 사용자가 메뉴를 찾는 과정과 수정 전후의 화면을 확인했습니다. 모바일 메뉴 변경은 미리보기와 직접 사용한 결과를 바탕으로 판단했으며, 전환율 변화는 측정하지 않았습니다.

The navigation decision was based on preview and device checks. I didn’t measure conversion rates.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS · Supabase Auth/PostgreSQL/Storage · next-intl

## Development setup

This is a portfolio source snapshot, not a one-command clone of the production service. It contains no production credentials or user data. Database migrations are incremental; read `supabase/README.md` before preparing a separate development database. The schema snapshot and incremental migrations must not be blindly applied together.

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and supply **your own development** Supabase settings.
3. Prepare the development schema and required Storage buckets.
4. Run `npm run dev`.

```bash
npm run check:i18n
npm run lint
npm run build
```

The commands above are available validation commands, not a claim that this public snapshot has passed an end-to-end production test. Email, cron and other integrations require separate configuration.

## Snapshot scope

Based on source commit `b01723e`. See [PUBLICATION.md](PUBLICATION.md). Deployment automation, private notes and production association files are omitted. This repository is intended for code review and discussion; the live product is maintained separately.
