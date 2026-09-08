# OzKoStage · 호주 한인 연극 플랫폼

**공연·오디션·아티스트·단체 정보를 연결하는 개인 웹/PWA 프로젝트**

[Live product](https://ozkostage.com/) · [Kijin Lee / 이기진](https://github.com/ken-do-it)

## Why I built it

호주 한인 연극 정보를 찾는 사람이 공연, 오디션, 참여 단체 정보를 한곳에서 탐색할 수 있도록 만들었습니다. 단순한 소개 페이지를 넘어 단체의 정보 관리와 사용자 탐색 경험을 함께 다루었습니다.

## My role & AI assistance

개인 프로젝트로 제품 요구사항을 정하고, 화면을 직접 사용하며 문제를 보고하고, 수정 결과를 확인했습니다. ChatGPT·Claude·Codex가 구현과 디버깅에 상당 부분 참여했습니다. 코드를 모두 독립적으로 직접 작성한 경험으로 제시하지 않습니다.

One concrete example: I identified mobile navigation and layout problems, requested a preview before merging a redesign, and followed up when the first change still produced a layout regression. AI assisted with implementation; my contribution was specifying the intended experience and checking the result.

## Decision case: mobile navigation

- **문제:** 모바일에서 주요 화면 이동과 메뉴 접근이 불편했습니다.
- **검토:** 스와이프 중심 접근과 주요 목적지를 직접 누르는 하단 내비게이션을 논의했습니다.
- **선택:** 주요 목적지는 하단에서 바로 접근하고 추가 메뉴는 별도 패널로 여는 방향을 적용했습니다. 이동 목적지가 눈에 보이는 것이 중요했습니다.
- **검증 과정:** 미리보기 브랜치 확인 후 반영을 요청했고, 반영 뒤 발견한 레이아웃 문제를 다시 보고해 수정했습니다.
- **한계:** 정량적인 사용자 실험이나 전환율 개선 수치를 주장하지 않습니다.

## Code review map

| Area | Entry point |
|---|---|
| Mobile navigation | `src/components/layout/MobileNavigation.tsx` |
| App routes and dashboards | `src/app/` |
| Authentication and DB clients | `src/lib/supabase/`, `src/proxy.ts` |
| Data model and permissions | `supabase/schema/`, `supabase/migrations/` |
| Existing checks | `scripts/`, `supabase/tests/` |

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
