# AGENTS.md — OpenRin Docs (`openRin/docs`)

Multi-repo bilingual documentation hub for the `openRin/*` ecosystem (`https://docs.openrin.org`), powered by the workspace static site generator `@openrin/ssg` (`packages/ssg`).

## Commands

- `bun run sync` — fetch bilingual docs from all repos in `versions.json` into `.generated-docs/` (set `OPENRIN_LOCAL_REPOS=/path/to/stable` to sync from local sibling checkouts).
- `bun run check:hygiene` — run `scripts/check-docs-hygiene.ts` against `.generated-docs/v1/`.
- `bun run check` — typecheck root (`tsc --noEmit`) + `@openrin/ssg` + docs hygiene guard.
- `bun run test` — run `@openrin/ssg` unit tests (`bun test`).
- `bun run build` — full pipeline: `sync` → `check:hygiene` → `@openrin/ssg` static build into `doc_build/`.
- `bun run dev` / `bun run preview` — local watch server or static preview of `doc_build/`.

## Manifest & Sidebar Rules (`versions.json`, `ssg.config.ts`, `config/`)

- **Version Sources**: `v1` (`locale-bcp47`, default) pulls from `main` across `openRin/Rin`, `openRin/sdk`, `openRin/stats`, and official ecosystem repos (`plugin-mailbox`, `plugin-demo-mode`, `plugin-db-migrator`, `plugin-entry-notice`, `plugin-oauth-oidc`, `theme-shiue`). `v0` (`legacy-rspress`) is frozen at the `v0.3.2` commit on `openRin/Rin`'s `legacy` branch.
- **Exact H1 Parity (Mandatory)**: Every sidebar entry title in `config/v1-zh.ts` and `config/v1-en.ts` MUST match its corresponding Markdown page's `# H1` character-for-character in both `zh_CN` and `en_US`.
- **No Unreleased/Next Labels**: Keep v1 switcher label clean (`"v1"`, badge `最新`/`Latest`); do not reintroduce `"Next"` or `next` branch refs.

## CI Doc Hygiene Guard

- `scripts/check-docs-hygiene.ts` scans all synced `.md`/`.mdx` files in `.generated-docs/v1/` on every `bun run build` and `bun run check` (including GitHub Actions `.github/workflows/deploy.yml`).
- Fails the build on any occurrence of:
  - Internal dev/prerelease version strings matching `/\b1\.0\.1-(?:alpha\d*|dev\.[0-9a-zA-Z.]+)/`.
  - Legacy private repo name matching `/\bpeace\b/i`.
- Never bypass or loosen the hygiene guard; fix leaked references in the upstream source repository instead.

## Branch Governance & Deployment

- `main` is the sole production branch and auto-deploys to GitHub Pages (`https://docs.openrin.org`) via `.github/workflows/deploy.yml`.
- Upstream `openRin/*` repos can also trigger rebuilds via `repository_dispatch` (`sync-docs`).

## Issue & PR Fix Protocol

- Keep changes tightly scoped without unrelated refactors; add/update `@openrin/ssg` tests when generator or layout behavior changes.
- Verify locally with `OPENRIN_LOCAL_REPOS=/home/xeu/projects/stable bun run build && bun run check && bun run test` before pushing.
- Link issues with `Fixes #N` (or `Closes #N`) and use conventional commits (`feat:`, `fix:`, `chore:`, `docs:`, `style:`, `test:`).
