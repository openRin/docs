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
        label: "Next",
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
              { text: "插件开发", link: "/plugins/overview", activeMatch: "/plugins/" },
              { text: "架构说明", link: "/architecture", activeMatch: "/architecture" },
            ],
            sidebar: [
              {
                text: "使用指南",
                items: [
                  { text: "快速开始", slug: "guide/quick-start" },
                  { text: "部署指南", slug: "guide/deploy" },
                  { text: "用户手册", slug: "guide/user-handbook" },
                  { text: "运维最佳实践", slug: "guide/best-practices" },
                  { text: "安装与管理插件", slug: "guide/plugins" },
                  { text: "API 与 MCP", slug: "guide/api-and-mcp" },
                ],
              },
              {
                text: "插件开发",
                items: [
                  { text: "插件架构与清单", slug: "plugins/overview" },
                  { text: "主题开发指南", slug: "plugins/theme-development" },
                  { text: "功能模块与服务端", slug: "plugins/module-development" },
                  { text: "管理后台扩展", slug: "plugins/admin-extensions" },
                  { text: "插件开发实战示例", slug: "plugins/examples" },
                  { text: "插件最佳实践与陷阱", slug: "plugins/best-practices" },
                  { text: "调试、测试与发布", slug: "plugins/testing-and-publishing" },
                ],
              },
              {
                text: "深入理解",
                items: [
                  { text: "核心特性", slug: "features" },
                  { text: "边缘内核", slug: "edge-kernel" },
                  { text: "R2 写穿透镜像", slug: "r2-mirror" },
                  { text: "架构说明", slug: "architecture" },
                ],
              },
            ],
            landing: {
              title: "Rin",
              tagline: "基于 Cloudflare Workers 与 D1 的开源博客系统。",
              actions: [
                { text: "阅读文档", link: "/guide/quick-start", variant: "secondary" },
                { text: "在线演示", link: "https://demo.openrin.org", variant: "secondary" },
              ],
              deployCard: {
                label: "部署到 Cloudflare",
                href: "/guide/deploy",
                buttonText: "部署到 Cloudflare",
              },
              showcase: {
                iframeUrl: "https://demo.openrin.org/",
                alt: "Rin 在线演示 (demo.openrin.org)",
                caption: "demo.openrin.org",
                href: "https://demo.openrin.org",
              },
              features: [
                {
                  title: "零服务器部署",
                  description: "仅需 Cloudflare Workers + D1 免费额度，无需预配置环境变量。",
                },
                {
                  title: "模块化功能",
                  description: "文章、随笔、评论、友链、全文搜索、统计与 AI 摘要按需开关。",
                },
                {
                  title: "主题与插件",
                  description: "内置 Rin Classic 主题，支持后台从 GitHub 安装社区主题与插件。",
                },
                {
                  title: "开放接口",
                  description: "原生多语言、备份导入、REST API 与内置 MCP 端点。",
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
              { text: "Plugins", link: "/en/plugins/overview", activeMatch: "/plugins/" },
              { text: "Architecture", link: "/en/architecture", activeMatch: "/architecture" },
            ],
            sidebar: [
              {
                text: "Guide",
                items: [
                  { text: "Quick Start", slug: "guide/quick-start" },
                  { text: "Deploy Guide", slug: "guide/deploy" },
                  { text: "User Handbook", slug: "guide/user-handbook" },
                  { text: "Best Practices", slug: "guide/best-practices" },
                  { text: "Install & Manage Plugins", slug: "guide/plugins" },
                  { text: "API & MCP", slug: "guide/api-and-mcp" },
                ],
              },
              {
                text: "Plugin Development",
                items: [
                  { text: "Architecture & Manifest", slug: "plugins/overview" },
                  { text: "Theme Development", slug: "plugins/theme-development" },
                  { text: "Feature Modules & Server", slug: "plugins/module-development" },
                  { text: "Admin UI Extensions", slug: "plugins/admin-extensions" },
                  { text: "Plugin Examples", slug: "plugins/examples" },
                  { text: "Best Practices & Pitfalls", slug: "plugins/best-practices" },
                  { text: "Testing & Publishing", slug: "plugins/testing-and-publishing" },
                ],
              },
              {
                text: "Deep Dive",
                items: [
                  { text: "Features Overview", slug: "features" },
                  { text: "Edge Core", slug: "edge-kernel" },
                  { text: "R2 Write-Through Mirror", slug: "r2-mirror" },
                  { text: "Architecture", slug: "architecture" },
                ],
              },
            ],
            landing: {
              title: "Rin",
              tagline: "Open-source blogging platform built on Cloudflare Workers & D1.",
              actions: [
                { text: "Read Docs", link: "/en/guide/quick-start", variant: "secondary" },
                { text: "Live Demo", link: "https://demo.openrin.org", variant: "secondary" },
              ],
              deployCard: {
                label: "Deploy to Cloudflare",
                href: "/en/guide/deploy",
                buttonText: "Deploy to Cloudflare",
              },
              showcase: {
                iframeUrl: "https://demo.openrin.org/en/",
                alt: "Rin Live Demo (demo.openrin.org)",
                caption: "demo.openrin.org",
                href: "https://demo.openrin.org/en/",
              },
              features: [
                {
                  title: "Zero-Server Deploy",
                  description: "Runs on Cloudflare Workers + D1 free tier with no required env vars.",
                },
                {
                  title: "Modular Features",
                  description: "Toggle posts, moments, comments, friends, search, analytics, and AI tools.",
                },
                {
                  title: "Themes & Plugins",
                  description: "Built-in Rin Classic theme, plus one-click GitHub themes and plugins.",
                },
                {
                  title: "Open & Extensible",
                  description: "Multi-lingual support, full export/import, REST API, and built-in MCP.",
                },
              ],
            },
          },
        ],
      };
    }

    return {
      id: v.version,
      label: "Legacy",
      rootDir: join(GENERATED_DIR, v.version),
      isLegacy: true,
      landing: false,
      legacyNotice: {
        zh: "你正在查看 Rin Legacy (v0) 历史版本文档（仅作归档参考）。",
        en: "You are viewing archived Rin Legacy (v0) documentation.",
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
