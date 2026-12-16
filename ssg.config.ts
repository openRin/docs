import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createDocsSite } from "@openrin/ssg/docs";

const ROOT = resolve(import.meta.dir);
const GENERATED_DIR = join(ROOT, ".generated-docs");

interface VersionsManifest {
  defaultVersion: string;
  versions: Array<{
    version: string;
    layout: "locale-bcp47" | "legacy-rspress";
  }>;
}

const manifest = JSON.parse(
  readFileSync(join(ROOT, "versions.json"), "utf8"),
) as VersionsManifest;

export default createDocsSite({
  title: "Rin",
  description: "基于 Cloudflare Workers + D1 的开源模块化边缘博客系统",
  icon: "/rin-icon.png",
  logo: "/rin-icon.png",
  githubUrl: "https://github.com/openRin/Rin",
  outDir: join(ROOT, "doc_build"),
  base: process.env.DOCS_BASE || "/",
  siteUrl: process.env.DOCS_SITE_URL || "https://docs.openrin.org",
  publicDir: join(GENERATED_DIR, "public"),
  defaultVersion: manifest.defaultVersion,
  defaultLocale: "zh",
  footer: {
    zh: "Rin · 基于 Cloudflare Workers + D1 的开源模块化边缘博客系统",
    en: "Rin · Edge-first, modular open-source blogging platform on Cloudflare Workers + D1",
  },
  versions: manifest.versions.map((v) => {
    if (v.layout === "locale-bcp47") {
      return {
        id: v.version,
        label: `${v.version} (Latest)`,
        rootDir: join(GENERATED_DIR, v.version),
        landing: true,
        locales: [
          {
            id: "zh",
            label: "简体中文",
            dir: "zh_CN",
            title: "Rin",
            description: "基于 Cloudflare Workers + D1 的开源模块化边缘博客系统",
            outlineTitle: "本页大纲",
            nav: [
              { text: "使用指南", link: "/guide/quick-start", activeMatch: "/guide/" },
              { text: "架构说明", link: "/architecture", activeMatch: "/architecture" },
            ],
            sidebar: [
              {
                text: "使用指南",
                items: [
                  { text: "快速开始", slug: "guide/quick-start" },
                  { text: "部署指南", slug: "guide/deploy" },
                  { text: "插件与主题", slug: "guide/plugins" },
                  { text: "API 与 MCP", slug: "guide/api-and-mcp" },
                ],
              },
              {
                text: "深入理解",
                items: [{ text: "架构说明", slug: "architecture" }],
              },
            ],
            landing: {
              badge: "Rin v1 · Cloudflare Workers + D1",
              title: "为边缘而生的开源模块化博客",
              tagline:
                "只需 Cloudflare Worker 与 D1 免费额度即可部署。同步 Micro-JSX 零水合 SSR、GitHub 原生插件生态与内置 MCP 服务。",
              actions: [
                { text: "快速开始", link: "/guide/quick-start", variant: "primary" },
                { text: "查看架构", link: "/architecture", variant: "secondary" },
              ],
              quickStartLabel: "本地启动预览",
              quickStartCommand: "git clone https://github.com/openRin/Rin.git && cd Rin && bun install && bun run dev",
              featuresTitle: "核心特性",
              features: [
                {
                  icon: "zap",
                  title: "极致轻量与 PoP 缓存",
                  description: "同步 Micro-JSX 直接输出 HTML，不依赖重型运行时；Worker 入口极简，配合 PoP 缓存实现毫秒级响应。",
                },
                {
                  icon: "layers",
                  title: "免费额度友好",
                  description: "仅需 Cloudflare Worker + D1 即可完整运行；R2、KV 与 Turnstile 按需自动探测接入，零强制付费依赖。",
                },
                {
                  icon: "plug",
                  title: "插件与主题生态",
                  description: "通过 @openrin/theme-sdk 与 RIN_PLUGINS 扩展独立主题或功能模块，支持管理后台 GitHub App 一键安装。",
                },
                {
                  icon: "terminal",
                  title: "内置 REST API 与 MCP",
                  description: "提供个人访问令牌与 Streamable HTTP MCP 端点（/api/mcp），让 AI 客户端直接安全地读写博客内容。",
                },
                {
                  icon: "shield",
                  title: "端到端类型与 HTML 安全",
                  description: "从 D1 查询到 @openrin/contracts 契约全链路 TypeScript 严格校验，所有渲染 HTML 均经过严格清洗。",
                },
                {
                  icon: "globe",
                  title: "原生双语与多版本文档",
                  description: "内置简体中文与英文多语言路由、多版本切换以及零依赖前端全文检索。",
                },
              ],
            },
          },
          {
            id: "en",
            label: "English",
            dir: "en_US",
            title: "Rin",
            description: "An edge-first, modular open-source blogging platform on Cloudflare Workers + D1",
            outlineTitle: "ON THIS PAGE",
            nav: [
              { text: "Guide", link: "/en/guide/quick-start", activeMatch: "/guide/" },
              { text: "Architecture", link: "/en/architecture", activeMatch: "/architecture" },
            ],
            sidebar: [
              {
                text: "Guide",
                items: [
                  { text: "Quick Start", slug: "guide/quick-start" },
                  { text: "Deploy Guide", slug: "guide/deploy" },
                  { text: "Plugins & Themes", slug: "guide/plugins" },
                  { text: "API & MCP", slug: "guide/api-and-mcp" },
                ],
              },
              {
                text: "Deep Dive",
                items: [{ text: "Architecture", slug: "architecture" }],
              },
            ],
            landing: {
              badge: "Rin v1 · Cloudflare Workers + D1",
              title: "Edge-First Modular Blogging Platform",
              tagline:
                "Runs comfortably on Cloudflare Workers + D1 free tier. Synchronous Micro-JSX SSR, GitHub-native plugins, and built-in MCP.",
              actions: [
                { text: "Quick Start", link: "/en/guide/quick-start", variant: "primary" },
                { text: "Architecture", link: "/en/architecture", variant: "secondary" },
              ],
              quickStartLabel: "Run locally in seconds",
              quickStartCommand: "git clone https://github.com/openRin/Rin.git && cd Rin && bun install && bun run dev",
              featuresTitle: "Why Rin",
              features: [
                {
                  icon: "zap",
                  title: "Ultra-Light & PoP Cached",
                  description: "Synchronous Micro-JSX renders HTML directly with zero hydration overhead and minimal Worker cold starts.",
                },
                {
                  icon: "layers",
                  title: "Free-Tier Ready",
                  description: "Only Worker + D1 required. R2, KV, and Turnstile are auto-detected and strictly optional.",
                },
                {
                  icon: "plug",
                  title: "Theme & Plugin SDK",
                  description: "Build custom themes and feature modules with @openrin/* SDKs or install community plugins via RIN_PLUGINS.",
                },
                {
                  icon: "terminal",
                  title: "Built-in REST API & MCP",
                  description: "Authenticate with Personal Access Tokens and connect AI assistants directly via /api/mcp.",
                },
                {
                  icon: "shield",
                  title: "Strict Types & Sanitized HTML",
                  description: "End-to-end TypeScript contracts and strict HTML sanitization across edge and browser pipelines.",
                },
                {
                  icon: "globe",
                  title: "Bilingual & Multi-Version",
                  description: "First-class English and Simplified Chinese support with versioned documentation.",
                },
              ],
            },
          },
        ],
      };
    }

    return {
      id: v.version,
      label: `${v.version} (Legacy)`,
      rootDir: join(GENERATED_DIR, v.version),
      isLegacy: true,
      landing: false,
      legacyNotice: {
        zh: `你正在查看 Rin ${v.version} 历史版本文档（仅作归档参考）。`,
        en: `You are viewing legacy Rin ${v.version} documentation (archived).`,
      },
      locales: [
        {
          id: "zh",
          label: "简体中文",
          dir: "zh",
          outlineTitle: "本页大纲",
          nav: [
            { text: "指南", link: `/${v.version}/guide`, activeMatch: "/guide" },
            { text: "环境变量", link: `/${v.version}/env`, activeMatch: "/env" },
          ],
          sidebar: [
            {
              text: "指南",
              items: [
                { text: "简介", slug: "guide" },
                { text: "部署指南", slug: "guide/deploy" },
                { text: "本地开发", slug: "guide/development" },
                { text: "环境变量", slug: "env" },
                { text: "迁移指南", slug: "guide/migration" },
                { text: "Webhook", slug: "guide/webhook" },
                { text: "RSS", slug: "guide/rss" },
                { text: "测试指南", slug: "guide/testing" },
                { text: "贡献指南", slug: "guide/contribution" },
                { text: "提交规范", slug: "guide/commit-convention" },
                { text: "发布流程", slug: "guide/release" },
                { text: "更新日志", slug: "guide/changelog" },
              ],
            },
            {
              text: "博客",
              items: [{ text: "v0.3.0 发布说明", slug: "blog/v0.3.0-release" }],
            },
          ],
        },
        {
          id: "en",
          label: "English",
          dir: "en",
          outlineTitle: "ON THIS PAGE",
          nav: [
            { text: "Guide", link: `/${v.version}/en/guide`, activeMatch: "/guide" },
            { text: "Env", link: `/${v.version}/en/env`, activeMatch: "/env" },
          ],
          sidebar: [
            {
              text: "Guide",
              items: [
                { text: "Introduction", slug: "guide" },
                { text: "Deploy", slug: "guide/deploy" },
                { text: "Development", slug: "guide/development" },
                { text: "Environment Variables", slug: "env" },
                { text: "Migration", slug: "guide/migration" },
                { text: "Webhook", slug: "guide/webhook" },
                { text: "RSS", slug: "guide/rss" },
                { text: "Testing", slug: "guide/testing" },
                { text: "Contribution", slug: "guide/contribution" },
                { text: "Commit Convention", slug: "guide/commit-convention" },
                { text: "Release", slug: "guide/release" },
                { text: "Changelog", slug: "guide/changelog" },
              ],
            },
            {
              text: "Blog",
              items: [{ text: "v0.3.0 Release", slug: "blog/v0.3.0-release" }],
            },
          ],
        },
      ],
    };
  }),
});
