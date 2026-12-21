# Claude Code notes for this repo

This repo is `@levuche/kit`, the product theme and helpers shared by levuche.com and the app. It is public: never commit secrets, tokens, client or
account ids, emails or anyone's personal data.

## Start here

1. Read the shared skills `levuche-skills`, then `levuche-map`. They live
   only in `Levuche/design`, and `.claude/shared-skills.mjs` copies them
   into this repo's `.claude/skills/` (git-ignored) at the start of every
   session, from `../design` when it's beside this repo or from a clone in
   `.claude/.design-cache` (design#100). So your Skill tool lists them
   with this repo's own. If it doesn't (a session started above the repos
   runs no hook), run `npm run skills` and read
   `.claude/skills/<name>/SKILL.md`. The copies are replaced on every run:
   change a shared skill only in `Levuche/design`.
2. Read README and `docs/RELEASING.md`.
3. Load the skills for the job (each one's description says when).

## The rule

Whenever you fix, decide or find out something another session could run
into, **update the matching skill in the same pull request** as the work,
and say so in the PR under What changes. This repo's skills live in
`.claude/skills/<name>/SKILL.md`. A shared skill lives only in
`Levuche/design`: change it there, in a PR into `main`, and link that PR
from this one (see `levuche-skills`).

## This repo's own skills

| Skill         | Use it for                                            |
| ------------- | ----------------------------------------------------- |
| `kit-package` | Every export, the rules, tests and how to release kit |

Shared skills (in `Levuche/design`, used by every repo): `levuche-skills`, `levuche-map`,
`levuche-brand`, `levuche-design-system`, `levuche-release`,
`levuche-new-section`,
`levuche-live-check`, `levuche-sign-in-billing`, `buildbase`, `cloudflare`,
`github`, `stripe-checkout`, `google-analytics`, `nextjs`, `testing`.

## Before you push

Branch `type/short-name` from `dev` (feature, fix, hotfix, chore, docs,
ci), run `npm run check`, open a PR into `dev` with the template filled. The
owner merges.
