import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

interface VersionEntry {
  version: string;
  commit: string;
  docsPath: string;
  layout: "locale-bcp47" | "legacy-rspress";
}

interface VersionsManifest {
  repo: string;
  defaultVersion: string;
  versions: VersionEntry[];
}

const ROOT = resolve(import.meta.dir, "..");
const GENERATED_DIR = join(ROOT, ".generated-docs");
const TMP_DIR = join(ROOT, ".tmp-sync");
const PUBLIC_SRC = join(ROOT, "public");

function writeJson(filePath: string, data: unknown): void {
  writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function rewriteRepoRelativeLinks(
  dir: string,
  repo: string,
  commit: string,
  docsPath: string,
): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      rewriteRepoRelativeLinks(full, repo, commit, docsPath);
      continue;
    }
    if (!/\.(md|mdx)$/i.test(entry.name)) continue;

    const raw = readFileSync(full, "utf8");
    const updated = raw.replace(
      /\]\(((?:\.\.\/)+)([^)#\s]+)(#[^)\s]*)?\)/g,
      (match, dots: string, target: string, hash = "") => {
        const upLevels = dots.split("../").length - 1;
        // Files under docs/<locale>/ are 2+ levels below repo root; docs/<locale>/guide/ are 3+ levels.
        const isRepoRootLink =
          (upLevels >= 2 &&
            /^(README|CONTRIBUTING|AGENTS|LICENSE|apps\/|packages\/|scripts\/)/.test(target)) ||
          upLevels >= 3;
        if (!isRepoRootLink) return match;
        return `](https://github.com/${repo}/blob/${commit}/${target}${hash})`;
      },
    );
    if (updated !== raw) {
      writeFileSync(full, updated, "utf8");
    }
  }
}

function writeV1Scaffold(targetLangDir: string, lang: "zh" | "en"): void {
  const isZh = lang === "zh";
  writeJson(join(targetLangDir, "_meta.json"), [
    {
      text: isZh ? "使用指南" : "Guide",
      link: "/guide/quick-start",
      activeMatch: "/guide/",
    },
    {
      text: isZh ? "架构说明" : "Architecture",
      link: "/architecture",
      activeMatch: "/architecture",
    },
  ]);

  const guideDir = join(targetLangDir, "guide");
  if (existsSync(guideDir)) {
    writeJson(join(guideDir, "_meta.json"), [
      { type: "file", name: "quick-start", label: isZh ? "快速开始" : "Quick Start" },
      { type: "file", name: "deploy", label: isZh ? "部署指南" : "Deploy Guide" },
      { type: "file", name: "plugins", label: isZh ? "插件与主题" : "Plugins & Themes" },
      { type: "file", name: "api-and-mcp", label: isZh ? "API 与 MCP" : "API & MCP" },
    ]);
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

async function fetchAndExtractCommit(repo: string, commit: string, destDir: string): Promise<string> {
  const url = `https://codeload.github.com/${repo}/tar.gz/${commit}`;
  const headers: Record<string, string> = { "User-Agent": "openrin-docs-sync" };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
  }

  const tarPath = join(TMP_DIR, `${commit}.tar.gz`);
  writeFileSync(tarPath, new Uint8Array(await res.arrayBuffer()));

  mkdirSync(destDir, { recursive: true });
  const proc = spawnSync("tar", ["-xzf", tarPath, "-C", destDir, "--strip-components=1"], {
    encoding: "utf8",
  });
  if (proc.status !== 0) {
    throw new Error(`tar extract failed for ${commit}: ${proc.stderr}`);
  }
  return destDir;
}

async function main() {
  const manifest = JSON.parse(
    readFileSync(join(ROOT, "versions.json"), "utf8"),
  ) as VersionsManifest;

  rmSync(GENERATED_DIR, { recursive: true, force: true });
  rmSync(TMP_DIR, { recursive: true, force: true });
  mkdirSync(GENERATED_DIR, { recursive: true });
  mkdirSync(TMP_DIR, { recursive: true });

  if (existsSync(PUBLIC_SRC)) {
    cpSync(PUBLIC_SRC, join(GENERATED_DIR, "public"), { recursive: true });
  }

  try {
    for (const item of manifest.versions) {
      console.log(`Syncing ${item.version} from ${manifest.repo}@${item.commit.slice(0, 8)}...`);
      const repoDir = await fetchAndExtractCommit(
        manifest.repo,
        item.commit,
        join(TMP_DIR, item.version),
      );
      const srcDocsRoot = join(repoDir, item.docsPath);
      const versionOut = join(GENERATED_DIR, item.version);
      mkdirSync(versionOut, { recursive: true });

      if (item.layout === "locale-bcp47") {
        const zhSrc = join(srcDocsRoot, "zh_CN");
        const enSrc = join(srcDocsRoot, "en_US");
        const zhDest = join(versionOut, "zh");
        const enDest = join(versionOut, "en");

        if (!existsSync(zhSrc) || !existsSync(enSrc)) {
          throw new Error(`Missing zh_CN or en_US in ${item.version} (${srcDocsRoot})`);
        }

        cpSync(zhSrc, zhDest, { recursive: true });
        cpSync(enSrc, enDest, { recursive: true });
        rewriteRepoRelativeLinks(zhDest, manifest.repo, item.commit, item.docsPath);
        rewriteRepoRelativeLinks(enDest, manifest.repo, item.commit, item.docsPath);
        writeV1Scaffold(zhDest, "zh");
        writeV1Scaffold(enDest, "en");
      } else {
        const zhSrc = join(srcDocsRoot, "zh");
        const enSrc = join(srcDocsRoot, "en");
        const zhDest = join(versionOut, "zh");
        const enDest = join(versionOut, "en");

        cpSync(zhSrc, zhDest, { recursive: true });
        cpSync(enSrc, enDest, { recursive: true });
        mergeDirNoOverwrite(join(srcDocsRoot, "public"), join(GENERATED_DIR, "public"));

        if (!existsSync(join(zhDest, "index.md")) && existsSync(join(srcDocsRoot, "index.md"))) {
          cpSync(join(srcDocsRoot, "index.md"), join(zhDest, "index.md"));
        }
        if (!existsSync(join(zhDest, "_meta.json")) && existsSync(join(zhDest, "_nav.json"))) {
          cpSync(join(zhDest, "_nav.json"), join(zhDest, "_meta.json"));
        }
        if (!existsSync(join(enDest, "_meta.json")) && existsSync(join(enDest, "_nav.json"))) {
          cpSync(join(enDest, "_nav.json"), join(enDest, "_meta.json"));
        }
      }
    }
  } finally {
    rmSync(TMP_DIR, { recursive: true, force: true });
  }

  console.log(`Synced ${manifest.versions.length} doc version(s) into .generated-docs/`);
}

await main();
