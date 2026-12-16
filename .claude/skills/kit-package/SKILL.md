---
name: kit-package
description: @levuche/kit - what each export does (brand, buildbaseConfig, cn and presets, formatPrice, feeSplit and feeRuleFor, referral, tracking, theme.css; server: requireEnv, shared session cookie helpers, forwardForm), its rules (no secrets, no Buildbase SDK dependency, CHANGELOG line per change), tests, and how to release a version and bump the apps. Use before changing kit, adding a helper both apps need, or releasing kit.
---

# @levuche/kit

Shared helpers and the product theme for levuche.com and the app. Ships
TypeScript source (`exports`: `.`, `./server`, `./theme.css`). Releasing:
`docs/RELEASING.md` and `levuche-release`.

## What's in it

`@levuche/kit` (runs anywhere):

- `brand`: name, owner, addresses.
- `buildbaseConfig(input)`, `isOrgId`, `buildbaseEnvironmentId(config)`
  (org id for production, `<orgId>-<key>` otherwise),
  `BUILDBASE_DEFAULT_SERVER_URL`. Public `NEXT_PUBLIC_*` values only,
  written out in full so Next inlines them.
- `cn()`: clsx + tailwind-merge that knows kit and ui presets. Add any new
  preset utility here or classes collide.
- `formatPrice(minor, currency)` ("$9", "$12.50"), `formatPercent`.
- Fees (`src/fees.ts`, selling D2 and D5 in `levuche-selling`):
  `feeSplit(amountMinor, currency, rule, stripeEstimate)` gives `buyerPays`,
  `fee`, `stripeFee`, `creatorGets` and `free`, all integer minor units,
  never negative, always adding up. `feeRuleFor(typeKey, { default, types })`
  picks a type's rule (one rule today). `FEE_SPLIT_LABELS` holds the four
  line words, `feeShare(rule)` the percentage for `formatPercent`, `NO_FEE`
  Buildbase's "no fee". A `FeeRule` is `percentBps` (whole basis points),
  `fixedMinor`, `minimumMinor`, the `currency` of those two and `rounding`
  (`half-up` by default). The app maps Buildbase's rule onto it; ui's
  `<SaleSplit>` only draws the result.
- Referral: `REFERRAL_PARAM='ref'`, `withReferral`, `forwardReferral`,
  `isReferralCode`.
- Tracking: `sendBlockAction(action, sinks)` → goal `block_<action>`, plus
  `lead` for sign-ups; never throws; link addresses without query.

`@levuche/kit/server` (throws if imported in the browser):

- `requireEnv(name)` (error names the variable, never the value).
- Session: `sessionCookieName(env)`, `SHARED_COOKIE_DOMAIN`,
  `sharedCookieDomain(hostname)`, `sessionCookieOptions(url)` (Secure
  follows the request protocol), `expireHostOnlySessionCookie(name, url)`.
  `SESSION_MAX_AGE` is 180 days, Buildbase's longest session: the cookie
  only holds the id and Buildbase ends the session (30 days, 90 with
  "Remember me"). A 30-day cookie cut remembered sign-ins short.
  Both apps must use these (see `levuche-sign-in-billing`).
- Forms: `forwardForm(request, { formId, fields, … })`: refuses cross-site
  posts, honeypot `company`, trims and validates, passes captcha; answers
  `{ ok }` or `{ error }` (`not_configured`, `invalid_fields`,
  `captcha_failed`, `rate_limited`, …). Rate-limit before calling.

`@levuche/kit/theme.css`: tokens v2.0 `--lv-*` light and dark, shadcn
names, Tailwind mappings, the one scale (look A: `text-display`, `-title`,
`-lead`, `-body`, `-small`; older names are aliases), spacing in steps of 8,
containers, radii 12 and 16, controls 44 px (48 on touch), and the focus
ring (`--lv-focus`, 3 px, offset 2). Must not import Tailwind itself. A new
text, spacing, radius or container preset also goes in `cn.ts`'s
tailwind-merge lists, or `cn()` drops one of two classes. Values in
`levuche-design-system`.

## Rules

- No keys, tokens, private ids or `.env` in kit (CI fails if `npm pack`
  would include `.env`, `.pem` or `.key`).
- No Buildbase SDK dependency: apps pass SDK functions in.
- Every change an app can see gets a CHANGELOG line under `## Unreleased`.
- Theme changes come from `Levuche/design` tokens first (`design-tokens`).
- No fee or price number in `src/fees.ts`: every number comes from the rule
  passed in. `fees.test.ts` fails on any number literal there but 0, 1, 2
  and 10 000 (basis points per whole).
- Team PRs only.

## Commands and tests

`npm run check` = lint, Prettier, typecheck, `vitest run`. One test file per
helper in `test/`; `fees.test.ts` checks `feeSplit` against the golden
fixture in `test/fee-split.fixture.ts`; `package.test.ts` checks every
export path exists and the CHANGELOG has a section for the package version;
`@levuche/kit/app.css` is the app redesign's compact scale, app only: every
name carries `app-` (`text-app-body`, `h-app-control`, `rounded-app-md`,
`max-w-app-content`), so levuche.com (which doesn't import it) and creator
blocks (Tailwind's own `text-sm` and `--site-*`) never change. It must not
set `--levuche-control*` or `--font-sans`; `theme.test.ts` checks that, and
44 px controls on touch. A new preset there goes in `cn.ts` too.

`theme.test.ts` checks light and dark have the same tokens and every token
is mapped, that the redesign's colour pairs pass contrast (4.5:1 text, 3:1
borders and focus), that no v1 name is left and that shadcn's names map
onto v2.0.

Tokens v2.0 (the app redesign): `--lv-canvas` is the page behind cards
(v1's `surface`) and `--lv-surface` is cards and panels (white in light).
The v1 names without a v2 twin (`bg`, `card`, `border`, `field-border`,
`brand-2`, `success-bg`, `danger-border`, `shadow`) are gone (kit#39): use
`canvas` or `surface`, `surface`, `line`, `line-strong`, `primary-hover`,
`success-soft`, `danger/30` or `danger-soft`, and a shadow of the app's own.
shadcn's `--background` is `--lv-canvas`, `--card` and `--popover`
`--lv-surface`, `--border` `--lv-line` and `--input` `--lv-line-strong`.

## Releasing

1. `chore/release-x.y.z` from dev: bump `package.json`, move Unreleased
   under `## x.y.z` (exactly; the workflow matches it), PR into dev
   ("Release x.y.z").
2. PR dev → main, merge commit.
3. Tag the merge commit (the owner, or an agent on their word):

   ```sh
   git switch main && git pull
   git tag -a vx.y.z -m "@levuche/kit x.y.z" && git push origin vx.y.z
   ```

   The Release workflow checks the tag matches `package.json` and is on
   `main`, runs checks and publishes the GitHub release from the CHANGELOG
   section.

4. Each app bumps `github:Levuche/kit#vx.y.z` in its own PR.

## Pitfalls

- Merging the release PR can delete `dev`; recreate it from `main`.
- Never move or delete a pushed tag; ship a patch.
- Don't make the tag from GitHub's "Draft a new release" form: it tags the
  branch it shows (`dev` by default) before the version is bumped or `dev`
  is merged into `main`, and the Release workflow then fails. `v0.3.0` was
  made that way on 1 Dec 2026 and skipped; 0.3.1 is the release.
- Tag only once the dev → main PR is merged and `git pull` shows its merge
  commit on `main`: `v0.4.0` was pushed on 2 Dec 2026 while that PR (#24)
  was still open, so it sits on 0.3.1's code; it was left alone and 0.4.1
  is the release. Check with `git ls-remote origin refs/tags/vx.y.z
refs/heads/main` and `git show vx.y.z:package.json`.
- README's consumer table goes stale; check the apps' `package.json`.
- Avoid regexes like `/\/+$/` on untrusted strings (CodeQL); trim without
  regex.
- `eslint` and `@eslint/js` move a major together: Dependabot opens them
  as two PRs and the `@eslint/js` one fails `npm ci` until `eslint` is in.
  `@eslint/js` 10's recommended set adds `no-useless-assignment`.
- `typescript` can only go as high as `typescript-eslint`'s peer range
  allows (`npm view typescript-eslint peerDependencies`); a Dependabot PR
  past it fails `npm ci` with ERESOLVE.
- The fee golden fixture holds **placeholder** values until the owner reads
  the real ones from Buildbase's Money preview (dev console, $5 to $500;
  the $1 row by hand). Replace the rule, estimate and rows together and drop
  the PLACEHOLDER note. Buildbase's docs don't say how the preview rounds:
  set `rounding` on the rule to whatever reproduces it to the cent.
- A rule's fixed part and minimum are in one currency. `feeSplit` refuses a
  sale in another currency rather than treat 30 cents as 30 yen; a
  percentage-only rule works in any currency.

## When you learn something

Add it here in the same PR (see `levuche-skills`).
