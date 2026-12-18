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
  deployWizardSlugs: ["guide/quick-start"],
  variables: {
    zh: {
      storageKey: "openrin-docs-vars-v1",
      buttonLabel: "配置域名",
      title: "自定义文档配置",
      description:
        "输入你的真实域名与 Workers 域名后，文档正文、代码块与一键复制命令都会实时替换为你的实际地址，仅保存在本地浏览器。",
      resetLabel: "恢复默认",
      saveLabel: "完成",
      fields: [
        {
          key: "siteDomain",
          defaultValue: "blog.example.com",
          aliases: ["your-site.example", "blog.example"],
          label: "站点域名",
          placeholder: "blog.example.com",
          hint: "主站自定义域名，支持直接粘贴含 https:// 的完整链接，将自动提取主机名。",
          normalize: "host",
        },
        {
          key: "mediaDomain",
          defaultValue: "media.example.com",
          label: "媒体域名",
          placeholder: "media.example.com",
          hint: "绑定到 MEDIA_BUCKET 或 S3 兼容存储的独立图片与附件域名。",
          normalize: "host",
        },
        {
          key: "workerDomain",
          defaultValue: "<worker>.<subdomain>.workers.dev",
          aliases: [
            "my-rin-blog.workers.dev",
            "rin-blog.workers.dev",
            "<your-worker>.workers.dev",
            "&lt;your-worker&gt;.workers.dev",
            "<worker>.<your-subdomain>.workers.dev",
            "<your-worker>.<your-subdomain>.workers.dev",
          ],
          label: "Workers 域名",
          placeholder: "<worker>.<subdomain>.workers.dev",
          hint: "部署后可在 Actions 日志或 Cloudflare Workers 控制台查看完整 *.workers.dev 域名",
          normalize: "host",
        },
        {
          key: "statsDomain",
          defaultValue: "status.example.com",
          label: "状态页域名",
          placeholder: "status.example.com",
          hint: "OpenRin Stats 监控与公开状态页访问域名。",
          normalize: "host",
        },
      ],
    },
    en: {
      storageKey: "openrin-docs-vars-v1",
      buttonLabel: "My Domain",
      title: "Customize Docs Variables",
      description:
        "Enter your real domains and workers.dev host once. Prose, code blocks, and one-click copy buttons update live and stay strictly local in your browser.",
      resetLabel: "Reset to defaults",
      saveLabel: "Done",
      fields: [
        {
          key: "siteDomain",
          defaultValue: "blog.example.com",
          aliases: ["your-site.example", "blog.example"],
          label: "Site Domain",
          placeholder: "blog.example.com",
          hint: "Your primary site hostname. Pasting a full https:// URL automatically extracts the host.",
          normalize: "host",
        },
        {
          key: "mediaDomain",
          defaultValue: "media.example.com",
          label: "Media Domain",
          placeholder: "media.example.com",
          hint: "Dedicated hostname bound to MEDIA_BUCKET or S3-compatible media storage.",
          normalize: "host",
        },
        {
          key: "workerDomain",
          defaultValue: "<worker>.<subdomain>.workers.dev",
          aliases: [
            "my-rin-blog.workers.dev",
            "rin-blog.workers.dev",
            "<your-worker>.workers.dev",
            "&lt;your-worker&gt;.workers.dev",
            "<worker>.<your-subdomain>.workers.dev",
            "<your-worker>.<your-subdomain>.workers.dev",
          ],
          label: "Workers Domain",
          placeholder: "<worker>.<subdomain>.workers.dev",
          hint: "Copy your real <worker>.<subdomain>.workers.dev host from deploy logs or Cloudflare Dashboard",
          normalize: "host",
        },
        {
          key: "statsDomain",
          defaultValue: "status.example.com",
          label: "Status Domain",
          placeholder: "status.example.com",
          hint: "Hostname for your OpenRin Stats monitor and public status page.",
          normalize: "host",
        },
      ],
    },
  },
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
        label: "v1",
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
