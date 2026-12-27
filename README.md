# OzKoStage · Korean performing arts in Australia

[![Review tests](https://github.com/ken-do-it/ozkostage-portfolio/actions/workflows/review-tests.yml/badge.svg?branch=main)](https://github.com/ken-do-it/ozkostage-portfolio/actions/workflows/review-tests.yml)

[View runs](https://github.com/ken-do-it/ozkostage-portfolio/actions/workflows/review-tests.yml) · [Run locally](./TESTING.md)

GitHub Actions runs this suite on pushes and pull requests to `main`, or manually. Eight tests cover member search and assignment with an in-memory database and Supabase test doubles. They exclude live authentication and full RLS coverage.

[한국어](./README.ko.md) · [Run 8 tests](./TESTING.md) · [Kijin Lee](https://github.com/ken-do-it) · [Case study](https://kenjustdoit.com/en/#/project/ozkostage) · [Live site](https://ozkostage.com/) · [Resume](https://kenjustdoit.com/en/#/resume) · [kenjustdoitkr@gmail.com](mailto:kenjustdoitkr@gmail.com)

**Personal project · Live web app · Product design, membership permissions and operations**  
Next.js · TypeScript · Supabase · PostgreSQL

My time on stage with a Korean theatre group in Sydney inspired me to design this site, which I now run. This repository is a curated source snapshot. It omits the production repository’s full commit history.

## My contribution

[Search permissions](https://github.com/ken-do-it/ozkostage-portfolio/blob/main/supabase/schema/public-schema.snapshot.sql#L865-L894)

I separated search from membership changes so administrators could look up members without joining a company. The database function checks the caller’s role and omits email addresses from results.

[Search API](https://github.com/ken-do-it/ozkostage-portfolio/blob/main/src/app/api/company/members/route.ts#L75-L100) · Email searches require an exact match. Results contain only an ID, a name and a profile image URL.

[Mobile navigation](https://github.com/ken-do-it/ozkostage-portfolio/blob/main/src/components/layout/MobileNavigation.tsx#L28-L60) · I chose a bottom bar and a More panel to avoid conflicts between scrolling and closing the menu. I used AI tools extensively for coding and debugging and checked the behaviour in a preview.

## Local development

[Setup and technical guide (EN)](./PROJECT-GUIDE.md) · [Snapshot scope](https://github.com/ken-do-it/ozkostage-portfolio/blob/main/PUBLICATION.md)

Once the development environment is configured as described in the guide, run the following commands in order. **npm ci → npm run dev**
