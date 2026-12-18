import type { DocsLocaleConfig } from "@openrin/ssg/docs";

export function createLegacyV0Locales(versionId: string): DocsLocaleConfig[] {
  return [
    {
      id: "zh",
      label: "简体中文",
      dir: "zh",
      outlineTitle: "本页大纲",
      nav: [
        {
          text: "指南",
          link: `/${versionId}/guide`,
          activeMatch: ["guide", "blog"],
          icon: "book",
          description: "v0 历史版部署、开发与迁移说明",
          badge: "openRin/Rin",
        },
        {
          text: "环境变量",
          link: `/${versionId}/env`,
          activeMatch: "env",
          icon: "terminal",
          description: "v0 环境变量配置参考",
          badge: "openRin/Rin",
        },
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
        {
          text: "Guide",
          link: `/${versionId}/en/guide`,
          activeMatch: ["guide", "blog"],
          icon: "book",
          description: "Legacy v0 deploy, dev & migration guide",
          badge: "openRin/Rin",
        },
        {
          text: "Env",
          link: `/${versionId}/en/env`,
          activeMatch: "env",
          icon: "terminal",
          description: "Legacy v0 environment variable reference",
          badge: "openRin/Rin",
        },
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
  ];
}
