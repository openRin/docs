# OpenRin Docs (`openRin/docs`)

Multi-repo bilingual documentation hub for the `openRin/*` ecosystem (`https://docs.openrin.org`), powered by the workspace static site generator `@openrin/ssg` (`packages/ssg`).

## Documentation Sources (`versions.json`)

- **`v1` (`locale-bcp47`, default)** pulls bilingual Markdown docs from `main` across:
  - Core repositories: `openRin/Rin`, `openRin/sdk`, `openRin/stats`
  - Official standalone plugins (18): `openRin/plugin-mailbox`, `openRin/plugin-oauth-oidc`, `openRin/plugin-turnstile`, `openRin/plugin-demo-mode`, `openRin/plugin-db-migrator`, `openRin/plugin-entry-notice`, `openRin/plugin-shortlinks`, `openRin/plugin-reactions`, `openRin/plugin-friend-circle`, `openRin/plugin-media-shelf`, `openRin/plugin-guestbook`, `openRin/plugin-now`, `openRin/plugin-blog-cards`, `openRin/plugin-polls`, `openRin/plugin-downloads`, `openRin/plugin-showcase`, `openRin/plugin-custom-fields`, `openRin/plugin-comment-meta`
  - Official standalone theme (1): `openRin/theme-shiue`
- **`v0` (`legacy-rspress`)** is frozen at the `v0.3.2` commit on `openRin/Rin`'s `legacy` branch for archival reference.

See `AGENTS.md` for sidebar H1-parity rules, mandatory plugin screenshot requirements, and CI hygiene guards.

## Commands

```bash
bun install --frozen-lockfile
bun run sync           # Fetch docs into .generated-docs/ (set OPENRIN_LOCAL_REPOS=/path/to/stable for local checkouts)
bun run check:hygiene  # Run scripts/check-docs-hygiene.ts on .generated-docs/v1/
bun run check          # Typecheck root + @openrin/ssg + docs hygiene guard
bun run test           # Run @openrin/ssg unit tests
bun run dev            # Sync docs and start local dev server
bun run build          # Full pipeline: sync → check:hygiene → build into doc_build/
bun run preview        # Serve doc_build/ locally
```
