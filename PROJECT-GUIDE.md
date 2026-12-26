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
