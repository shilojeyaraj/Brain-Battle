# Contributing to Brain Battle

Thanks for your interest in contributing! This document explains how to set up
the project, our branching and commit conventions, and the pull request process.

## Getting started

1. Fork and clone the repository.
2. Install dependencies: `npm install`.
3. Copy environment variables: `cp .env.local.example .env.local` and fill in your keys.
4. Start the dev server: `npm run dev`.

See the [README](README.md) for full setup details.

## Branching strategy

We use a lightweight trunk-based flow:

- `main` — always deployable. Protected; changes land via pull request.
- `develop` — optional integration branch for larger efforts.
- `feature/<short-name>` — new features (e.g. `feature/clan-leaderboards`).
- `fix/<short-name>` — bug fixes (e.g. `fix/quiz-timer-drift`).
- `chore/<short-name>` — tooling, docs, and maintenance.

Branch off the latest `main`, keep branches focused, and rebase or merge `main`
in regularly to avoid drift.

## Commit messages — Conventional Commits

We follow the [Conventional Commits](https://www.conventionalcommits.org/) spec.
Format:

```
<type>(<optional scope>): <short summary>
```

Common types:

| Type       | Use for                                                 |
| ---------- | ------------------------------------------------------- |
| `feat`     | A new feature                                           |
| `fix`      | A bug fix                                               |
| `docs`     | Documentation only                                      |
| `style`    | Formatting only (no logic change)                       |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `perf`     | A performance improvement                               |
| `test`     | Adding or fixing tests                                  |
| `chore`    | Build process, tooling, dependencies                    |
| `ci`       | CI/CD configuration                                     |

Examples:

```
feat(clans): add Kahoot-style live session leaderboard
fix(notes): handle scanned PDFs with no extractable text
chore(ci): add CodeQL security scanning
```

## Before you open a PR

Run the same checks CI gates on:

```bash
npm run lint          # ESLint
npx tsc --noEmit      # Type check
npm run test:coverage # Unit & integration tests + coverage thresholds
```

Formatting is handled automatically: a pre-commit hook (Husky + lint-staged) runs
Prettier on your **staged** files when you commit. To format files manually, run
`npm run format` (or `npm run format:check` to verify). Linting (ESLint) and type
checks run in CI.

## Pull request process

1. Push your branch and open a PR against `main`.
2. Fill out the PR template (the checklist appears automatically).
3. Ensure CI is green — lint, type check, tests, and build all pass.
4. Request review. Address feedback with additional commits (avoid force-pushing
   during active review so reviewers can see incremental changes).
5. A maintainer merges once approved and CI is green. We prefer **squash merge**
   so `main` history stays a clean list of Conventional Commit summaries.

## Code style

- TypeScript, single quotes, no semicolons, 2-space indentation.
- Formatting is enforced by Prettier; linting by ESLint (`eslint-config-next`).
- Keep modules focused and colocate tests next to the code they cover
  (`foo.test.ts`) or under `tests/`.

## Reporting bugs and requesting features

Use the issue templates under **Issues → New issue**. For security issues, do
**not** open a public issue — see [SECURITY.md](SECURITY.md).
