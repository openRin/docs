# Rin Documentation Site (`openRin/docs`)

This repository contains the version manifest (`versions.json`), sync script (`scripts/sync-docs.ts`), and `@openrin/ssg` configuration (`ssg.config.ts`) used to build the multi-version bilingual Rin documentation site.

All Markdown documentation lives in [`openRin/Rin`](https://github.com/openRin/Rin) and is fetched at build time from the exact commit SHAs pinned in `versions.json`.

## Updating a Version

Edit `versions.json` with the target version name and `openRin/Rin` commit SHA:

```json
{
  "version": "v1",
  "commit": "<commit-sha>",
  "docsPath": "docs",
  "layout": "locale-bcp47"
}
```

## Local Preview

```bash
bun install
bun run dev
```

Or build the static site into `doc_build/`:

```bash
bun run build
```
