---
name: kit-package
description: @levuche/kit - what each export does (brand, buildbaseConfig, cn and presets, formatPrice, referral, tracking, theme.css; server: requireEnv, shared session cookie helpers, forwardForm), its rules (no secrets, no Buildbase SDK dependency, CHANGELOG line per change), tests, and how to release a version and bump the apps. Use before changing kit, adding a helper both apps need, or releasing kit.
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
- Referral: `REFERRAL_PARAM='ref'`, `withReferral`, `forwardReferral`,
  `isReferralCode`.
- Tracking: `sendBlockAction(action, sinks)` → goal `block_<action>`, plus
  `lead` for sign-ups; never throws; link addresses without query.

`@levuche/kit/server` (throws if imported in the browser):

- `requireEnv(name)` (error names the variable, never the value).
- Session: `sessionCookieName(env)`, `SHARED_COOKIE_DOMAIN`,
  `sharedCookieDomain(hostname)`, `sessionCookieOptions(url)` (Secure
  follows the request protocol), `expireHostOnlySessionCookie(name, url)`.
  Both apps must use these (see `levuche-sign-in-billing`).
- Forms: `forwardForm(request, { formId, fields, … })`: refuses cross-site
  posts, honeypot `company`, trims and validates, passes captcha; answers
  `{ ok }` or `{ error }` (`not_configured`, `invalid_fields`,
  `captcha_failed`, `rate_limited`, …). Rate-limit before calling.

`@levuche/kit/theme.css`: tokens v1.2 `--lv-*` light and dark, shadcn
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
- Team PRs only.

## Commands and tests

`npm run check` = lint, Prettier, typecheck, `vitest run`. One test file per
helper in `test/`; `package.test.ts` checks every export path exists and the
CHANGELOG has a section for the package version; `theme.test.ts` checks
light and dark have the same tokens and every token is mapped.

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
- README's consumer table goes stale; check the apps' `package.json`.
- Avoid regexes like `/\/+$/` on untrusted strings (CodeQL); trim without
  regex.
- `eslint` and `@eslint/js` move a major together: Dependabot opens them
  as two PRs and the `@eslint/js` one fails `npm ci` until `eslint` is in.
  `@eslint/js` 10's recommended set adds `no-useless-assignment`.
- `typescript` can only go as high as `typescript-eslint`'s peer range
  allows (`npm view typescript-eslint peerDependencies`); a Dependabot PR
  past it fails `npm ci` with ERESOLVE.

## When you learn something

Add it here in the same PR (see `levuche-skills`).
