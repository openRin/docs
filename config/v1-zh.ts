import type { DocsLocaleConfig } from "@openrin/ssg/docs";

export const v1ZhLocale: DocsLocaleConfig = {
  id: "zh",
  label: "简体中文",
  dir: "zh_CN",
  title: "OpenRin",
  description: "基于 Cloudflare Workers + D1 的开源边缘插件框架、博客系统与监控平台文档中心",
  outlineTitle: "本页大纲",
  nav: [
    {
      text: "Rin 博客",
      link: "/features",
      activeMatch: ["guide", "features", "edge-kernel", "r2-mirror", "architecture"],
      icon: "book",
      description: "产品特性、快速部署、使用手册与边缘架构",
      badge: "openRin/Rin",
    },
    {
      text: "博客插件",
      link: "/catalog",
      activeMatch: "catalog",
      icon: "blocks",
      description: "14 个内置博客插件与经典主题",
      badge: "openRin/Rin",
    },
    {
      text: "SDK 与核心",
      link: "/sdk/overview",
      activeMatch: "sdk",
      icon: "cpu",
      description: "领域无关边缘框架、CLI 与平台核心插件",
      badge: "openRin/sdk",
    },
    {
      text: "Stats 监控",
      link: "/stats/overview",
      activeMatch: "stats",
      icon: "activity",
      description: "边缘可用性监控、故障台与公开状态页",
      badge: "openRin/stats",
    },
    {
      text: "生态扩展",
      link: "/ecosystem/plugin-mailbox",
      activeMatch: "ecosystem",
      icon: "sparkles",
      description: "OAuth2 / OIDC 登录、Turnstile 人机验证、Mailbox、Demo Mode、DB Migrator、文章内容声明、边缘短链、表情互动、友链朋友圈、书影音墙、留言板与弹幕墙、近况与装备清单、动态博客名片、文章投票、资源下载、产品展示与 Shiue 主题",
      badge: "openRin/*",
    },
    {
      text: "插件开发",
      link: "/plugins/overview",
      activeMatch: "plugins",
      icon: "wrench",
      description: "插件清单、主题、服务端与后台开发",
      badge: "openRin/Rin",
    },
  ],
  sidebar: {
    "": [
      {
        text: "开始使用",
        items: [
          { text: "核心特性", slug: "features" },
          { text: "快速开始", slug: "guide/quick-start" },
          { text: "部署指南", slug: "guide/deploy" },
          { text: "自托管与 Docker 部署", slug: "guide/self-host" },
        ],
      },
      {
        text: "日常与运维",
        items: [
          { text: "用户手册", slug: "guide/user-handbook" },
          { text: "安装与管理插件", slug: "guide/plugins" },
          { text: "运维最佳实践", slug: "guide/best-practices" },
          { text: "API 与 MCP", slug: "guide/api-and-mcp" },
          { text: "从 Rin v0.3.x 迁移", slug: "guide/migration-v0" },
        ],
      },
      {
        text: "深入理解",
        items: [
          { text: "静态页面加速", slug: "r2-mirror" },
          { text: "架构说明", slug: "architecture" },
          { text: "边缘内核", slug: "edge-kernel" },
        ],
      },
    ],
    plugins: [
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
    ],
    catalog: [
      {
        text: "博客插件总览",
        items: [{ text: "博客插件与主题目录", slug: "catalog" }],
      },
      {
        text: "内容与交互",
        items: [
          { text: "文章与页面", slug: "catalog/entries" },
          { text: "历史版本", slug: "catalog/revisions" },
          { text: "媒体库与对象存储", slug: "catalog/media" },
          { text: "标签系统", slug: "catalog/tags" },
          { text: "文章分类", slug: "catalog/categories" },
          { text: "评论系统", slug: "catalog/comments" },
          { text: "全文搜索", slug: "catalog/search" },
          { text: "随笔动态", slug: "catalog/moments" },
          { text: "友情链接", slug: "catalog/friends" },
        ],
      },
      {
        text: "统计、AI 与运维",
        items: [
          { text: "基础访问统计", slug: "catalog/analytics" },
          { text: "高级流量洞察", slug: "catalog/analytics-insights" },
          { text: "AI 摘要", slug: "catalog/ai-summary" },
          { text: "数据导入与备份", slug: "catalog/importer" },
          { text: "静态页面加速", slug: "catalog/r2-mirror" },
        ],
      },
      {
        text: "内置主题",
        items: [{ text: "Rin Classic 主题", slug: "catalog/theme-classic" }],
      },
    ],
    sdk: [
      {
        text: "OpenRin SDK",
        items: [
          { text: "SDK 与架构总览", slug: "sdk/overview" },
          { text: "OpenRin CLI 指南", slug: "sdk/cli" },
          { text: "平台核心插件", slug: "sdk/plugins" },
        ],
      },
      {
        text: "平台核心插件（7 个）",
        items: [
          { text: "Admin Console", slug: "sdk/plugins/admin-console" },
          { text: "认证与用户权限", slug: "sdk/plugins/auth" },
          { text: "JSX 服务端渲染", slug: "sdk/plugins/renderer-jsx" },
          { text: "主题管理", slug: "sdk/plugins/themes" },
          { text: "通知中心", slug: "sdk/plugins/notifications" },
          { text: "模块与社区插件部署", slug: "sdk/plugins/modules" },
          { text: "MCP 服务器", slug: "sdk/plugins/mcp" },
        ],
      },
    ],
    stats: [
      {
        text: "OpenRin Stats",
        items: [
          { text: "OpenRin Stats 总览", slug: "stats/overview" },
          { text: "服务监控插件", slug: "stats/monitors" },
          { text: "故障事件插件", slug: "stats/incidents" },
          { text: "公开状态页与徽章", slug: "stats/status-page" },
          { text: "Status 主题", slug: "stats/theme-status" },
        ],
      },
    ],
    ecosystem: [
      {
        text: "官方扩展插件与主题",
        items: [
          { text: "Mailbox 收件箱插件", slug: "ecosystem/plugin-mailbox" },
          { text: "通用 OAuth2 / OIDC 登录", slug: "ecosystem/plugin-oauth-oidc" },
          { text: "Turnstile 人机验证", slug: "ecosystem/plugin-turnstile" },
          { text: "Demo Mode 演示沙箱", slug: "ecosystem/plugin-demo-mode" },
          { text: "D1 跨区域迁移", slug: "ecosystem/plugin-db-migrator" },
          { text: "文章内容声明", slug: "ecosystem/plugin-entry-notice" },
          { text: "边缘短链", slug: "ecosystem/plugin-shortlinks" },
          { text: "文章表情互动", slug: "ecosystem/plugin-reactions" },
          { text: "友链朋友圈", slug: "ecosystem/plugin-friend-circle" },
          { text: "书影音与追番墙", slug: "ecosystem/plugin-media-shelf" },
          { text: "留言板与弹幕墙", slug: "ecosystem/plugin-guestbook" },
          { text: "近况与装备清单", slug: "ecosystem/plugin-now" },
          { text: "边缘动态博客名片", slug: "ecosystem/plugin-blog-cards" },
          { text: "文章互动投票", slug: "ecosystem/plugin-polls" },
          { text: "资源下载面板", slug: "ecosystem/plugin-downloads" },
          { text: "产品展示与落地页", slug: "ecosystem/plugin-showcase" },
          { text: "文章自定义字段", slug: "ecosystem/plugin-custom-fields" },
          { text: "评论者属地与设备", slug: "ecosystem/plugin-comment-meta" },
          { text: "Shiue 瀑布流主题", slug: "ecosystem/theme-shiue" },
        ],
      },
    ],
  },
  landing: {
    badge: "OpenRin 多仓库文档中心",
    title: "OpenRin",
    tagline: "基于 Cloudflare Workers 与 D1 的模块化边缘应用生态：核心 SDK、Rin 博客、Stats 监控与开源插件。",
    actions: [
      { text: "浏览 SDK 文档", link: "/sdk/overview", variant: "secondary" },
      { text: "在线演示", link: "https://demo.openrin.org", variant: "secondary" },
    ],
    deployCard: {
      label: "快速部署 Rin",
      href: "/guide/quick-start",
      buttonText: "部署到 Cloudflare",
    },
    projectsTitle: "OpenRin 生态仓库",
    projects: [
      {
        title: "Rin 边缘博客",
        description: "零服务器、模块化开源博客系统，内置文章、媒体、评论、搜索、统计、AI 摘要与静态页面加速。",
        href: "/features",
        repoUrl: "https://github.com/openRin/Rin",
        repoLabel: "openRin/Rin",
      },
      {
        title: "@openrin/* SDK",
        description: "完全领域无关的边缘插件内核、声明式资源、CLI 构建工具与 7 个通用平台插件，零 apps/ 目录即可启动新应用。",
        href: "/sdk/overview",
        repoUrl: "https://github.com/openRin/sdk",
        repoLabel: "openRin/sdk",
      },
      {
        title: "OpenRin Stats",
        description: "基于同一套 SDK 构建的边缘服务可用性监控、邮件/Webhook 故障事件台与公开 SVG 状态徽章页。",
        href: "/stats/overview",
        repoUrl: "https://github.com/openRin/stats",
        repoLabel: "openRin/stats",
      },
      {
        title: "官方插件与主题生态",
        description: "独立维护的 OAuth2 / OIDC 登录、Turnstile 人机验证、Mailbox 边缘收件箱、边缘短链、文章表情互动、友链朋友圈、书影音与追番墙、留言板与弹幕墙、近况与装备清单、边缘动态博客名片、文章互动投票、资源下载面板、产品展示与落地页、Demo Mode 沙箱、DB Migrator、文章内容声明与 Shiue 瀑布流主题，支持后台一键安装。",
        href: "/ecosystem/plugin-mailbox",
        repoUrl: "https://github.com/openRin",
        repoLabel: "github.com/openRin",
      },
    ],
    showcase: {
      iframeUrl: "https://demo.openrin.org/",
      alt: "Rin 在线演示 (demo.openrin.org)",
      caption: "demo.openrin.org",
      href: "https://demo.openrin.org",
    },
    features: [
      {
        title: "零服务器部署",
        description: "仅需 Cloudflare Workers + D1 + Queue 免费额度即可运行全栈应用。",
      },
      {
        title: "领域无关 SDK",
        description: "23 个分层解耦的 @openrin/* 包，一套内核支撑博客、监控与任意边缘应用。",
      },
      {
        title: "完整插件生态",
        description: "7 个平台插件 + 14 个博客插件 + 3 个监控插件 + 官方主题与独立扩展。",
      },
      {
        title: "统一搜索与源码直达",
        description: "跨全组织仓库统一检索文档，每页直连对应 GitHub 仓库源码。",
      },
    ],
  },
};
