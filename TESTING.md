# OzKoStage · 8 automated tests

[한국어](./TESTING.ko.md)

I added these regression tests after the project for code review. I ran them on Windows against the public revision below with the test files added. Initial dependency installation requires internet access. No production keys, personal data or .env files are needed.

Tested source · [4981f07](https://github.com/ken-do-it/ozkostage-portfolio/tree/4981f07c14c4b37884cb38c732de6cdce9e6038c)  
Node.js 24.2.0 · npm 11.6.2  
Test source · [review-tests/member-permissions.test.cjs](./review-tests/member-permissions.test.cjs)

## Run from the repository root

Check that the review-tests directory contains the test file linked above.

~~~sh
npm --prefix review-tests ci --ignore-scripts --no-audit --no-fund
npm --prefix review-tests test
~~~

Success · **pass 8 · fail 0** · Exit code 0. Check the count and confirm that no tests were skipped.

## What to verify

- Check search denial for ordinary or missing profiles, both admin roles, result limits, exact email matching and returned fields (3).
- Check membership POST responses for anonymous users (401), ordinary users (403), admins without a company (400), members of another company (409) and unassigned members (200). Verify that a successful write uses the caller’s company instead of the submitted company (5).

## Scope

PGlite runs the search function from the SQL snapshot in memory with synthetic users and a stand-in for auth.uid(). The real Next.js POST handler uses fake Supabase clients. This does not verify live authentication, all row-level security policies or the deployed service.

## Troubleshooting

If a module is missing, repeat the first command. The suite installs its dependencies inside review-tests.

If an assertion fails, compare its expected and actual values and confirm the source revision above.
