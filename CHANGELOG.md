# Changelog

What changed in each release of @levuche/kit. Apps install a release by its
tag, such as `github:Levuche/kit#v0.1.0`; how to release is in
[docs/RELEASING.md](docs/RELEASING.md).

## Unreleased

- The licence is now the PolyForm Noncommercial License 1.0.0 (`LICENSE.md`, `NOTICE`): free for noncommercial use; any commercial use needs a commercial licence from Jagodana LLC. It replaces the view-only licence.

## 0.6.1

Keeps a remembered sign-in for as long as Buildbase does.

- `SESSION_MAX_AGE` is now 180 days, up from 30, so the shared session
  cookie lasts as long as Buildbase's longest session. A visitor who ticked
  "Remember me" (90 days) was asked to sign in again after 30 days, when
  the cookie ran out. Buildbase still ends the session itself, and the
  sites show signed out once it has.

## 0.6.0

Drops the v1 colour names now that the app and levuche.com use tokens
v2.0 only.

- Breaking: the v1 colour names without a v2.0 twin are gone (kit#39):
  `--lv-bg`, `--lv-card`, `--lv-border`, `--lv-field-border`,
  `--lv-brand-2`, `--lv-success-bg`, `--lv-danger-border` and `--lv-shadow`,
  with their `lv-*` classes and `shadow-lv`. Use `canvas` or `surface`,
  `surface`, `line`, `line-strong`, `primary-hover`, `success-soft` and
  `danger/30`.
- shadcn's names now follow v2.0: `--background` is `--lv-canvas`, `--card`
  and `--popover` are `--lv-surface`, `--border` is `--lv-line` and `--input`
  is `--lv-line-strong`. In light mode `bg-background` is now the tinted
  page, not white: use `bg-card` for a white box or field.

## 0.5.0

The app redesign's theme: tokens v2.0 colours and the app-only compact
scale. levuche.com stays on 0.4.2 until its own move: bumping it to 0.5.0
as it is would change its look (white `bg-lv-surface` cards in light, the
new light `--lv-danger` and `--lv-on-accent`, and shadcn's `--muted`).

- `@levuche/kit/app.css`, the app redesign's compact scale, for the app only
  (import it after `theme.css`): Inter text presets `text-app-display`,
  `-title` (both Sora), `-heading`, `-metric`, `-body` (14 px, 15 on touch),
  `-body-strong`, `-label` and `-small` (12 px, the smallest); controls
  `h-app-control` 32 px, `-xs` 24, `-sm` 28 and `-lg` 40, every one 44 px on
  touch; corners `rounded-app-xs` (4) to `-xl` (16); `shadow-app-xs`, `-md`
  and `-lg`, light and dark; `w-app-sidebar` (232), `w-app-rail` (56),
  `h-app-topbar` (52), `w-app-panel` (320), `max-w-app-content` (1200) and
  `max-w-app-form` (560); `ease-app-out`, `-in-out` and `-drawer`, with
  `--lv-duration-fast`, `-base` and `-slow` (120, 180, 240 ms) and
  `--lv-z-*` layers. Nothing in `theme.css` changes, so levuche.com and
  creator blocks look the same; `cn()` knows the new names.

- Tokens v2.0, the app redesign's colours (`--lv-*`, light and dark, with
  Tailwind names): new `surface-3`, `line`, `line-strong`, `brand-soft`,
  `on-brand-soft`, `primary-hover`, `primary-active`, `accent-strong`,
  `success-soft`, `on-success-soft`, `danger-hover`, `on-danger`,
  `danger-soft`, `on-danger-soft`, `overlay`, `skeleton`, `skeleton-shine`,
  `tooltip`, `on-tooltip`, `tooltip-ok` and `tooltip-err`.
- Changes an app can see: `--lv-canvas` is now the page behind cards
  (`#F6F7FD` / `#0D0E26`, v1's `surface` in light) and `--lv-surface` is
  cards and panels (`#FFFFFF` light; dark unchanged), so `bg-lv-surface`
  turns white in light: use `bg-lv-canvas` for the old look. Light
  `--lv-danger` is `#B42318` (was `#9B1C1C`), light `--lv-on-accent` is
  `#14154A` (was `#24257A`), and shadcn's `--muted` follows `--lv-canvas`
  (dark `#0D0E26`, was `#14153A`).
- The v1 names with no v2 twin (`bg`, `card`, `border`, `field-border`,
  `brand-2`, `success-bg`, `danger-border`, `shadow`) keep their values
  until every screen has moved.

## 0.4.2

Stricter form checks. Nothing is required of an app: a form post the page
itself sends is unchanged.

- `forwardForm` refuses a field longer than its `max` with
  `invalid_fields` instead of cutting it, so a post that skips the page's
  own limits never loses its end unseen.
- `forwardForm`'s email check is stricter: a domain of two parts or more
  ending in two letters or more, and no dot at either end of the part before
  the `@` or two dots together (`a@b.c` and `a..b@x.com` are refused).

## 0.4.1

Fees for selling. Nothing is required of an app until it uses them. The
`v0.4.0` tag was made from `main` before this release reached it, so it
holds 0.3.1's code and isn't a release: install `v0.4.1`.

- Fees for selling: `feeSplit(amountMinor, currency, rule, stripeEstimate)`
  splits a sale into what the buyer pays, Levuche's fee, Stripe's card fee
  (about) and what the creator gets (about), in integer minor units, never
  negative; a free claim (0) takes no fee and is marked `free`.
  `feeRuleFor(typeKey, rules)` picks the rule for a selling type,
  `FEE_SPLIT_LABELS` has the words for the four lines, `feeShare()` gives a
  rule's percentage for `formatPercent()`, and `NO_FEE` is a rule that takes
  no fee. Kit holds no fee number: the app passes Buildbase's rule in.

## 0.3.1

Look A for the website and the app. The `v0.3.0` tag was made from `dev`
before the version was bumped, so it isn't a release: install `v0.3.1`.

- One scale for levuche.com and the app (look A): five text sizes
  (`text-display`, `text-title`, `text-lead`, `text-body`, `text-small`),
  spacing in steps of 8, corners of 12 and 16 px. The older names (`text-h1`
  to `text-h4`, `text-ui`, `text-caption`, `text-price`) stay as aliases, so
  nothing breaks, but pages that used them get the new sizes.
- Controls are 44 px with a mouse and 48 px on touch (`min-h-control`), up
  from 40 and 44.
- Design tokens v1.2: `--lv-focus` (navy on light, amber on dark) for one
  focus ring everywhere, 3 px with a 2 px offset, and `--lv-field-border`
  for field edges that pass 3:1. shadcn's `--ring` and `--input` now use them.

## 0.2.0

Shared sign-in, affiliate links, block tracking and forms for the website
and the app. Nothing from 0.1.0 changes, so moving to it needs no code
changes.

- Shared sign-in: `@levuche/kit/server` names the session cookie and sets it
  on levuche.com, so the website and the app share one sign-in
  (`sessionCookieName()`, `sessionCookieOptions()`, `sharedCookieDomain()`,
  `expireHostOnlySessionCookie()`).
- Affiliate links: `withReferral()` and `forwardReferral()` carry an
  affiliate's code from one Levuche site to another, with
  `isReferralCode()`, `REFERRAL_PARAM` and `REFERRAL_EVENT`.
- `buildbaseEnvironmentId()`: the id Buildbase knows an environment by.
- Block tracking: `sendBlockAction()` sends what @levuche/ui's
  `useBlockActions()` reports to Buildbase tracking, as goals, with
  sign-ups also sent as the `lead` event.
- Forms: `forwardForm()` in `@levuche/kit/server` checks a form post and
  forwards it to a Buildbase form, and `refuseCrossSitePost()` refuses a
  post from another site.
- Release workflow: fills in the title and notes of a release already made on
  GitHub, instead of failing.

## 0.1.0

The first release.

- `@levuche/kit/theme.css`: the product theme from design tokens v1.1
  (`--lv-*`, light and dark), its shadcn/ui and Tailwind names, and the size
  presets (`text-h1`, `py-section`, `max-w-layout`, `rounded-card`,
  `min-h-control` and the rest).
- `cn()`, which joins class names and knows the size presets.
- `formatPrice()` and `formatPercent()`.
- `brand`: Levuche's name, owner and addresses.
- `buildbaseConfig()` and `isOrgId()`: checked public Buildbase settings.
- `@levuche/kit/server`: `readEnv()`, `requireEnv()` and `assertServer()`.
