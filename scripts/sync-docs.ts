import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  buildOfficialPluginCatalog,
  extractOfficialPluginCatalogEntry,
  isEcosystemSource,
  type OfficialPluginCatalogEntry,
} from "./plugins-catalog.ts";

export interface RepoSourceEntry {
  /** GitHub owner/repo, e.g. "openRin/sdk" */
  repo: string;
  /** Commit SHA or branch name to fetch from GitHub */
  ref: string;
  /** Path to docs directory inside the repo (e.g. "docs") */
  docsPath: string;
  /** Target subdir prefix inside each locale dir ("" for root, "sdk", "stats", "ecosystem/plugin-mailbox") */
  targetPrefix: string;
  /** Optional local directory name under OPENRIN_LOCAL_REPOS (e.g. "rin", "sdk", "stats") */
  localDir?: string;
  /** Optional display label for badges & search */
  label?: string;
  /** Branch name for GitHub "Edit this page" links */
  editBranch?: string;
}

export interface VersionEntry {
  version: string;
  layout: "locale-bcp47" | "legacy-rspress";
  /** Multi-repo sources for this version */
  sources?: RepoSourceEntry[];
  /** Legacy single-repo fields */
  repo?: string;
  commit?: string;
  docsPath?: string;
}

export interface VersionsManifest {
  repo: string;
  defaultVersion: string;
  versions: VersionEntry[];
}

const ROOT = resolve(import.meta.dir, "..");
const GENERATED_DIR = join(ROOT, ".generated-docs");
const TMP_DIR = join(ROOT, ".tmp-sync");
const PUBLIC_SRC = join(ROOT, "public");

export const MAX_TARBALL_BYTES = 50 * 1024 * 1024;
export const FETCH_TIMEOUT_MS = 30_000;

export async function readResponseBytesWithLimit(
  res: Response,
  maxBytes: number = MAX_TARBALL_BYTES,
  label = "response",
): Promise<Uint8Array> {
  const contentLengthHeader = res.headers.get("content-length")?.trim();
  if (contentLengthHeader && /^\d+$/.test(contentLengthHeader)) {
    const contentLength = Number(contentLengthHeader);
    if (contentLength > maxBytes) {
      await res.body?.cancel();
      throw new Error(
        `Tarball ${label} exceeds max allowed size (${contentLength} > ${maxBytes} bytes)`,
      );
    }
  }

  if (!res.body) {
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.byteLength > maxBytes) {
      throw new Error(
        `Tarball ${label} exceeds max allowed size (${bytes.byteLength} > ${maxBytes} bytes)`,
      );
    }
    return bytes;
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new Error(
          `Tarball ${label} exceeds max allowed size (> ${maxBytes} bytes)`,
        );
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const result = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

function rewriteRepoRelativeLinks(dir: string, repo: string, ref: string): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      rewriteRepoRelativeLinks(full, repo, ref);
      continue;
    }
    if (!/\.(md|mdx)$/i.test(entry.name)) continue;

    const raw = readFileSync(full, "utf8");
    const updated = raw.replace(
      /\]\(((?:\.\.\/)+)([^)#\s]+)(#[^)\s]*)?\)/g,
      (match, dots: string, target: string, hash = "") => {
        const upLevels = dots.split("../").length - 1;
        const isRepoRootLink =
          (upLevels >= 2 &&
            /^(README|CONTRIBUTING|AGENTS|LICENSE|packages\/|plugins\/|scripts\/|src\/)/.test(
              target,
            )) ||
          upLevels >= 3;
        if (!isRepoRootLink) return match;
        return `](https://github.com/${repo}/blob/${ref}/${target}${hash})`;
      },
    );
    if (updated !== raw) {
      writeFileSync(full, updated, "utf8");
    }
  }
}

function mergeDirNoOverwrite(srcDir: string, destDir: string): void {
  if (!existsSync(srcDir)) return;
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    const src = join(srcDir, entry.name);
    const dest = join(destDir, entry.name);
    if (entry.isDirectory()) {
      mergeDirNoOverwrite(src, dest);
    } else if (!existsSync(dest)) {
      cpSync(src, dest);
    }
  }
}

export async function fetchAndExtractRef(
  repo: string,
  ref: string,
  destDir: string,
): Promise<string> {
  const url = `https://codeload.github.com/${repo}/tar.gz/${ref}`;
  const headers: Record<string, string> = { "User-Agent": "openrin-docs-sync" };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    await res.body?.cancel();
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
  }

  const tarballBytes = await readResponseBytesWithLimit(res, MAX_TARBALL_BYTES, `${repo}@${ref}`);
  const safeName = `${repo.replace(/[^a-zA-Z0-9_-]/g, "_")}-${ref.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  const tarPath = join(TMP_DIR, `${safeName}.tar.gz`);
  writeFileSync(tarPath, tarballBytes);

  mkdirSync(destDir, { recursive: true });
  const proc = spawnSync("tar", ["-xzf", tarPath, "-C", destDir, "--strip-components=1"], {
    encoding: "utf8",
  });
  if (proc.status !== 0) {
    throw new Error(`tar extract failed for ${repo}@${ref}: ${proc.stderr}`);
  }
  return destDir;
}

async function resolveSourceRepoDir(
  source: RepoSourceEntry,
  tmpSubdir: string,
  localReposRoot?: string,
): Promise<string> {
  if (localReposRoot && source.localDir) {
    const candidate = resolve(localReposRoot, source.localDir);
    if (existsSync(join(candidate, source.docsPath))) {
      console.log(`  [local] ${source.repo} <- ${candidate}/${source.docsPath}`);
      return candidate;
    }
  }
  console.log(`  [github] ${source.repo}@${source.ref.slice(0, 12)} (${source.docsPath})`);
  return fetchAndExtractRef(source.repo, source.ref, join(TMP_DIR, tmpSubdir));
}

async function main() {
  const manifest = JSON.parse(
    readFileSync(join(ROOT, "versions.json"), "utf8"),
  ) as VersionsManifest;
  const localReposRoot = process.env.OPENRIN_LOCAL_REPOS?.trim() || undefined;

  rmSync(GENERATED_DIR, { recursive: true, force: true });
  rmSync(TMP_DIR, { recursive: true, force: true });
  mkdirSync(GENERATED_DIR, { recursive: true });
  mkdirSync(TMP_DIR, { recursive: true });

  if (existsSync(PUBLIC_SRC)) {
    cpSync(PUBLIC_SRC, join(GENERATED_DIR, "public"), { recursive: true });
  }

  try {
    for (const item of manifest.versions) {
      const versionOut = join(GENERATED_DIR, item.version);
      mkdirSync(versionOut, { recursive: true });

      if (item.layout === "locale-bcp47") {
        const sources: RepoSourceEntry[] = item.sources ?? [
          {
            repo: item.repo ?? manifest.repo,
            ref: item.commit ?? "main",
            docsPath: item.docsPath ?? "docs",
            targetPrefix: "",
          },
        ];

        console.log(`Syncing ${item.version} (${sources.length} repo source(s))...`);
        const zhRoot = join(versionOut, "zh_CN");
        const enRoot = join(versionOut, "en_US");
        mkdirSync(zhRoot, { recursive: true });
        mkdirSync(enRoot, { recursive: true });
        const collectCatalog = item.version === manifest.defaultVersion;
        const catalogEntries: OfficialPluginCatalogEntry[] = [];

        for (let idx = 0; idx < sources.length; idx++) {
          const src = sources[idx]!;
          const repoDir = await resolveSourceRepoDir(src, `${item.version}-${idx}`, localReposRoot);
          const docsRoot = join(repoDir, src.docsPath);
          const prefix = src.targetPrefix.replace(/^\/+|\/+$/g, "");
          const zhSrc = join(docsRoot, "zh_CN");
          const enSrc = join(docsRoot, "en_US");
          const zhDest = prefix ? join(zhRoot, prefix) : zhRoot;
          const enDest = prefix ? join(enRoot, prefix) : enRoot;

          if (!existsSync(zhSrc) || !existsSync(enSrc)) {
            throw new Error(`Missing zh_CN or en_US in ${src.repo} (${docsRoot})`);
          }

          mkdirSync(zhDest, { recursive: true });
          mkdirSync(enDest, { recursive: true });
          cpSync(zhSrc, zhDest, { recursive: true });
          cpSync(enSrc, enDest, { recursive: true });
          rewriteRepoRelativeLinks(zhDest, src.repo, src.editBranch ?? src.ref);
          rewriteRepoRelativeLinks(enDest, src.repo, src.editBranch ?? src.ref);
          mergeDirNoOverwrite(join(docsRoot, "public"), join(GENERATED_DIR, "public"));

          if (collectCatalog && isEcosystemSource(src)) {
            catalogEntries.push(extractOfficialPluginCatalogEntry(src, repoDir));
          }
        }

        if (collectCatalog) {
          const publicOut = join(GENERATED_DIR, "public");
          mkdirSync(publicOut, { recursive: true });
          const catalog = buildOfficialPluginCatalog(catalogEntries, {
            docsBaseUrl: process.env.DOCS_SITE_URL || "https://docs.openrin.org",
          });
          writeFileSync(
            join(publicOut, "plugins.json"),
            `${JSON.stringify(catalog, null, 2)}\n`,
            "utf8",
          );
          console.log(`Generated plugins.json (${catalog.plugins.length} official extension(s))`);
        }
      } else {
        const repo = item.repo ?? manifest.repo;
        const commit = item.commit ?? "main";
        const docsPath = item.docsPath ?? "docs/docs";
        console.log(`Syncing legacy ${item.version} from ${repo}@${commit.slice(0, 8)}...`);
        const repoDir = await fetchAndExtractRef(repo, commit, join(TMP_DIR, item.version));
        const srcDocsRoot = join(repoDir, docsPath);
        cpSync(join(srcDocsRoot, "zh"), join(versionOut, "zh"), { recursive: true });
        cpSync(join(srcDocsRoot, "en"), join(versionOut, "en"), { recursive: true });
        mergeDirNoOverwrite(join(srcDocsRoot, "public"), join(GENERATED_DIR, "public"));
      }
    }
  } finally {
    rmSync(TMP_DIR, { recursive: true, force: true });
  }

  console.log(`Synced ${manifest.versions.length} doc version(s) into .generated-docs/`);
}

if (import.meta.main) {
  await main();
}
