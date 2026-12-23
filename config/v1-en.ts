import type { DocsLocaleConfig } from "@openrin/ssg/docs";

export const v1EnLocale: DocsLocaleConfig = {
  id: "en",
  label: "English",
  dir: "en_US",
  title: "OpenRin",
  description:
    "Unified documentation hub for the OpenRin edge plugin SDK, Rin blogging platform, OpenRin Stats, and ecosystem plugins",
  outlineTitle: "ON THIS PAGE",
  nav: [
    {
      text: "Rin Blog",
      link: "/en/features",
      activeMatch: ["guide", "features", "edge-kernel", "r2-mirror", "architecture"],
      icon: "book",
      description: "Features, quick deploy, handbook & architecture",
      badge: "openRin/Rin",
    },
    {
      text: "Blog Plugins",
      link: "/en/catalog",
      activeMatch: "catalog",
      icon: "blocks",
      description: "14 built-in blog plugins & classic theme",
      badge: "openRin/Rin",
    },
    {
      text: "SDK & Core",
      link: "/en/sdk/overview",
      activeMatch: "sdk",
      icon: "cpu",
      description: "Domain-agnostic SDK, CLI & core plugins",
      badge: "openRin/sdk",
    },
    {
      text: "Stats",
      link: "/en/stats/overview",
      activeMatch: "stats",
      icon: "activity",
      description: "Edge uptime probes, incidents & status page",
      badge: "openRin/stats",
    },
    {
      text: "Ecosystem",
      link: "/en/ecosystem/plugin-mailbox",
      activeMatch: "ecosystem",
      icon: "sparkles",
      description: "OAuth2 / OIDC Login, Cloudflare Turnstile, Mailbox, Demo Mode, DB Migrator, Entry Notice, Short Links, Reactions, Friend Circle, Media Shelf, Guestbook, Now & Uses, Blog Cards, Polls, Downloads, Product Showcase & Shiue",
      badge: "openRin/*",
    },
    {
      text: "Plugin Dev",
      link: "/en/plugins/overview",
      activeMatch: "plugins",
      icon: "wrench",
      description: "Manifests, themes, modules & admin UI",
      badge: "openRin/Rin",
    },
  ],
  sidebar: {
    "": [
      {
        text: "Getting Started",
        items: [
          { text: "Core Features", slug: "features" },
          { text: "Quick Start", slug: "guide/quick-start" },
          { text: "Deploy Guide", slug: "guide/deploy" },
          { text: "Self-Hosting & Docker", slug: "guide/self-host" },
        ],
      },
      {
        text: "Daily Use & Ops",
        items: [
          { text: "User Handbook", slug: "guide/user-handbook" },
          { text: "Install & Manage Plugins", slug: "guide/plugins" },
          { text: "Best Practices", slug: "guide/best-practices" },
          { text: "API & MCP", slug: "guide/api-and-mcp" },
          { text: "Migrating from Rin v0.3.x", slug: "guide/migration-v0" },
        ],
      },
      {
        text: "Deep Dive",
        items: [
          { text: "Static Page Cache", slug: "r2-mirror" },
          { text: "Architecture", slug: "architecture" },
          { text: "Edge Core", slug: "edge-kernel" },
        ],
      },
    ],
    plugins: [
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
    ],
    catalog: [
      {
        text: "Overview",
        items: [{ text: "Blog Plugins & Themes", slug: "catalog" }],
      },
      {
        text: "Content & Interaction",
        items: [
          { text: "Entries & Pages", slug: "catalog/entries" },
          { text: "Post Revisions", slug: "catalog/revisions" },
          { text: "Media Library", slug: "catalog/media" },
          { text: "Tags", slug: "catalog/tags" },
          { text: "Categories", slug: "catalog/categories" },
          { text: "Comments", slug: "catalog/comments" },
          { text: "Full-Text Search", slug: "catalog/search" },
          { text: "Moments", slug: "catalog/moments" },
          { text: "Friends", slug: "catalog/friends" },
        ],
      },
      {
        text: "Analytics, AI & Ops",
        items: [
          { text: "Analytics", slug: "catalog/analytics" },
          { text: "Analytics Insights", slug: "catalog/analytics-insights" },
          { text: "AI Summary", slug: "catalog/ai-summary" },
          { text: "Importer & Backup", slug: "catalog/importer" },
          { text: "Static Page Cache", slug: "catalog/r2-mirror" },
        ],
      },
      {
        text: "Built-in Theme",
        items: [{ text: "Rin Classic Theme", slug: "catalog/theme-classic" }],
      },
    ],
    sdk: [
      {
        text: "OpenRin SDK",
        items: [
          { text: "SDK & Architecture Overview", slug: "sdk/overview" },
          { text: "OpenRin CLI Guide", slug: "sdk/cli" },
          { text: "Platform Core Plugins", slug: "sdk/plugins" },
        ],
      },
      {
        text: "Platform Core Plugins (7)",
        items: [
          { text: "Admin Console", slug: "sdk/plugins/admin-console" },
          { text: "Auth & Users", slug: "sdk/plugins/auth" },
          { text: "JSX SSR Renderer", slug: "sdk/plugins/renderer-jsx" },
          { text: "Themes Manager", slug: "sdk/plugins/themes" },
          { text: "Notifications", slug: "sdk/plugins/notifications" },
          { text: "Modules & Deploy", slug: "sdk/plugins/modules" },
          { text: "MCP Server", slug: "sdk/plugins/mcp" },
        ],
      },
    ],
    stats: [
      {
        text: "OpenRin Stats",
        items: [
          { text: "OpenRin Stats Overview", slug: "stats/overview" },
          { text: "Service Monitors", slug: "stats/monitors" },
          { text: "Incident Desk", slug: "stats/incidents" },
          { text: "Status Page & Badges", slug: "stats/status-page" },
          { text: "Status Theme", slug: "stats/theme-status" },
        ],
      },
    ],
    ecosystem: [
      {
        text: "Official Standalone Plugins & Themes",
        items: [
          { text: "Mailbox Plugin", slug: "ecosystem/plugin-mailbox" },
          { text: "Generic OAuth2 / OIDC Login", slug: "ecosystem/plugin-oauth-oidc" },
          { text: "Cloudflare Turnstile", slug: "ecosystem/plugin-turnstile" },
          { text: "Demo Mode Plugin", slug: "ecosystem/plugin-demo-mode" },
          { text: "D1 Region Migrator", slug: "ecosystem/plugin-db-migrator" },
          { text: "Entry Notice", slug: "ecosystem/plugin-entry-notice" },
          { text: "Edge Short Links", slug: "ecosystem/plugin-shortlinks" },
          { text: "Post Reactions", slug: "ecosystem/plugin-reactions" },
          { text: "Friend Circle", slug: "ecosystem/plugin-friend-circle" },
          { text: "Media Shelf", slug: "ecosystem/plugin-media-shelf" },
          { text: "Guestbook & Danmaku Wall", slug: "ecosystem/plugin-guestbook" },
          { text: "Now & Uses Pages", slug: "ecosystem/plugin-now" },
          { text: "Edge Blog Cards & Badges", slug: "ecosystem/plugin-blog-cards" },
          { text: "Post Polls", slug: "ecosystem/plugin-polls" },
          { text: "Download Panels", slug: "ecosystem/plugin-downloads" },
          { text: "Product Showcase & Landing Pages", slug: "ecosystem/plugin-showcase" },
          { text: "Entry Custom Fields", slug: "ecosystem/plugin-custom-fields" },
          { text: "Commenter Geo & Device", slug: "ecosystem/plugin-comment-meta" },
          { text: "Shiue Theme", slug: "ecosystem/theme-shiue" },
        ],
      },
    ],
  },
  landing: {
    badge: "OpenRin Multi-Repo Documentation Hub",
    title: "OpenRin",
    tagline:
      "Modular edge-first ecosystem on Cloudflare Workers & D1: core SDK, Rin blog, OpenRin Stats, and official plugins.",
    actions: [
      { text: "Explore SDK", link: "/en/sdk/overview", variant: "secondary" },
      { text: "Live Demo", link: "https://demo.openrin.org/en/", variant: "secondary" },
    ],
    deployCard: {
      label: "Deploy Rin",
      href: "/en/guide/quick-start",
      buttonText: "Deploy to Cloudflare",
    },
    projectsTitle: "OpenRin Ecosystem Repositories",
    projects: [
      {
        title: "Rin Blog",
        description:
          "Edge-first open-source blogging platform with posts, media, comments, FTS5 search, analytics, AI summaries, and Static Page Cache.",
        href: "/en/features",
        repoUrl: "https://github.com/openRin/Rin",
        repoLabel: "openRin/Rin",
      },
      {
        title: "@openrin/* SDK",
        description:
          "Domain-agnostic plugin kernel, declarative resources, CLI toolchain, and 7 platform core plugins with zero apps/ boilerplate.",
        href: "/en/sdk/overview",
        repoUrl: "https://github.com/openRin/sdk",
        repoLabel: "openRin/sdk",
      },
      {
        title: "OpenRin Stats",
        description:
          "Edge uptime probes, email/webhook incident desk, and public status pages with crisp SVG badges built on the exact same SDK.",
        href: "/en/stats/overview",
        repoUrl: "https://github.com/openRin/stats",
        repoLabel: "openRin/stats",
      },
      {
        title: "Ecosystem Plugins & Themes",
        description:
          "Standalone OAuth2 / OIDC Login, Cloudflare Turnstile, Mailbox inbox, Edge Short Links, Post Reactions, Friend Circle RSS aggregator, Media Shelf, Guestbook & Danmaku Wall, Now & Uses pages, Edge Blog Cards & Badges, Post Polls, Download Panels, Product Showcase, Demo Mode sandbox, DB Migrator, Entry Notice, and Shiue masonry theme — installable directly from Admin.",
        href: "/en/ecosystem/plugin-mailbox",
        repoUrl: "https://github.com/openRin",
        repoLabel: "github.com/openRin",
      },
    ],
    showcase: {
      iframeUrl: "https://demo.openrin.org/en/",
      alt: "Rin Live Demo (demo.openrin.org)",
      caption: "demo.openrin.org",
      href: "https://demo.openrin.org/en/",
    },
    features: [
      {
        title: "Zero-Server Edge Stack",
        description: "Runs on Cloudflare Workers + D1 + Queue free tier with zero external servers.",
      },
      {
        title: "Domain-Agnostic SDK",
        description: "23 cleanly layered @openrin/* packages powering blogs, status pages, and custom apps.",
      },
      {
        title: "Rich Plugin Ecosystem",
        description: "7 platform plugins, 14 blog plugins, 3 monitoring plugins, official themes & standalone repos.",
      },
      {
        title: "Unified Search & Source Links",
        description: "Search across every OpenRin repo from one bar, with direct GitHub edit links on every page.",
      },
    ],
  },
};
