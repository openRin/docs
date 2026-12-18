import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createDocsSite, type DocsRepoSourceConfig } from "@openrin/ssg/docs";
import { createLegacyV0Locales } from "./config/v0-legacy.ts";
import { v1EnLocale } from "./config/v1-en.ts";
import { v1ZhLocale } from "./config/v1-zh.ts";
import type { VersionsManifest } from "./scripts/sync-docs.ts";

const ROOT = resolve(import.meta.dir);
const GENERATED_DIR = join(ROOT, ".generated-docs");

const manifest = JSON.parse(
  readFileSync(join(ROOT, "versions.json"), "utf8"),
) as VersionsManifest;

export default createDocsSite({
  title: "OpenRin",
  description: "基于 Cloudflare Workers + D1 的开源边缘插件框架、博客系统与监控平台文档中心",
  icon: "/rin-icon.png",
  logo: "/rin-icon.png",
  githubUrl: "https://github.com/openRin",
  outDir: join(ROOT, "doc_build"),
  base: process.env.DOCS_BASE || "/",
  siteUrl: process.env.DOCS_SITE_URL || "https://docs.openrin.org",
  publicDir: join(GENERATED_DIR, "public"),
  defaultVersion: manifest.defaultVersion,
  defaultLocale: "zh",
  footer: {
    zh: "OpenRin · 基于 Cloudflare Workers + D1 的开源模块化边缘应用生态",
    en: "OpenRin · Modular edge-first open-source ecosystem on Cloudflare Workers + D1",
  },
  versions: manifest.versions.map((v) => {
    if (v.layout === "locale-bcp47") {
      const repoSources: DocsRepoSourceConfig[] = (v.sources ?? []).map((s) => ({
        prefix: s.targetPrefix,
        repo: s.repo,
        branch: s.editBranch ?? s.ref,
        docsPath: s.docsPath,
        label: s.label ?? s.repo,
      }));
      return {
        id: v.version,
        label: "Next",
        badge: { zh: "最新", en: "Latest" },
        description: {
          zh: "多仓库边缘生态：Rin、SDK、Stats 与官方插件",
          en: "Multi-repo edge ecosystem: Rin, SDK, Stats & plugins",
        },
        rootDir: join(GENERATED_DIR, v.version),
        landing: true,
        repoSources,
        locales: [v1ZhLocale, v1EnLocale],
      };
    }

    return {
      id: v.version,
      label: "Legacy",
      badge: { zh: "归档", en: "Archived" },
      description: {
        zh: "旧版单仓 Rin 博客文档（仅作历史参考）",
        en: "Archived single-repo Rin blog docs (reference only)",
      },
      rootDir: join(GENERATED_DIR, v.version),
      isLegacy: true,
      landing: false,
      legacyNotice: {
        zh: "你正在查看 Rin Legacy (v0) 历史版本文档（仅作归档参考）。",
        en: "You are viewing archived Rin Legacy (v0) documentation.",
      },
      locales: createLegacyV0Locales(v.version),
    };
  }),
});
