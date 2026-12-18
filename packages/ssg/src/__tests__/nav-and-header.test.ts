import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildStaticSite } from "../core/builder.ts";
import { createDocsSite, resolveActiveNavIndex } from "../docs/index.ts";
import type { DocsNavItem } from "../docs/types.ts";

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

const V1_NAV: DocsNavItem[] = [
  {
    text: "Rin 博客",
    link: "/guide/quick-start",
    activeMatch: ["guide", "features", "edge-kernel", "r2-mirror", "architecture"],
    icon: "book",
    description: "部署、使用手册与边缘架构",
    badge: "openRin/Rin",
  },
  {
    text: "博客插件",
    link: "/catalog",
    activeMatch: "catalog",
    icon: "blocks",
    description: "13 个内置博客插件与经典主题",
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
    description: "边缘可用性监控与公开状态页",
    badge: "openRin/stats",
  },
  {
    text: "生态扩展",
    link: "/ecosystem/plugin-mailbox",
    activeMatch: "ecosystem",
    icon: "sparkles",
    description: "官方扩展插件与主题",
    badge: "openRin/*",
  },
  {
    text: "插件开发",
    link: "/plugins/overview",
    activeMatch: "plugins",
    icon: "wrench",
    description: "插件清单、主题与服务端开发",
    badge: "openRin/Rin",
  },
];

const V0_NAV: DocsNavItem[] = [
  {
    text: "指南",
    link: "/v0/guide",
    activeMatch: ["guide", "blog"],
    icon: "book",
  },
  {
    text: "环境变量",
    link: "/v0/env",
    activeMatch: "env",
    icon: "terminal",
  },
];

describe("resolveActiveNavIndex", () => {
  test("highlights ONLY SDK (never Plugin Dev) on /sdk/plugins/admin-console", () => {
    expect(
      resolveActiveNavIndex(V1_NAV, "sdk/plugins/admin-console", "/sdk/plugins/admin-console"),
    ).toBe(2);
    expect(
      resolveActiveNavIndex(V1_NAV, "sdk/plugins/admin-console", "/en/sdk/plugins/admin-console"),
    ).toBe(2);
    expect(resolveActiveNavIndex(V1_NAV, "plugins/overview", "/plugins/overview")).toBe(5);
  });

  test("highlights Rin Blog on /features, /edge-kernel, /r2-mirror, /architecture", () => {
    for (const slug of ["features", "edge-kernel", "r2-mirror", "architecture", "guide/deploy"]) {
      expect(resolveActiveNavIndex(V1_NAV, slug, `/${slug}`)).toBe(0);
      expect(resolveActiveNavIndex(V1_NAV, slug, `/en/${slug}`)).toBe(0);
    }
  });

  test("picks longest matching prefix and handles v0 and landing routes cleanly", () => {
    const overlapping: DocsNavItem[] = [
      { text: "SDK", link: "/sdk/overview", activeMatch: "sdk" },
      { text: "SDK Plugins", link: "/sdk/plugins", activeMatch: "sdk/plugins" },
    ];
    expect(resolveActiveNavIndex(overlapping, "sdk/plugins/auth", "/sdk/plugins/auth")).toBe(1);
    expect(resolveActiveNavIndex(overlapping, "sdk/cli", "/sdk/cli")).toBe(0);

    expect(resolveActiveNavIndex(V1_NAV, "", "/")).toBe(-1);
    expect(resolveActiveNavIndex(V1_NAV, "", "/en")).toBe(-1);
    expect(resolveActiveNavIndex(V0_NAV, "guide/deploy", "/v0/guide/deploy")).toBe(0);
    expect(resolveActiveNavIndex(V0_NAV, "blog/v0.3.0-release", "/v0/blog/v0.3.0-release")).toBe(0);
    expect(resolveActiveNavIndex(V0_NAV, "env", "/v0/en/env")).toBe(1);
  });
});

describe("single-row header, RootToggle, and mobile drawer rendering", () => {
  test("renders single-row 3-column header without Row 2 tabs, RootToggle with exact 1 active space, and mobile nav on /sdk/plugins/admin-console", async () => {
    const root = mkdtempSync(join(tmpdir(), "openrin-nav-header-"));
    tempDirs.push(root);

    mkdirSync(join(root, "content/v1/zh_CN/sdk/plugins"), { recursive: true });
    mkdirSync(join(root, "content/v1/zh_CN/plugins"), { recursive: true });
    mkdirSync(join(root, "content/v0/zh/guide"), { recursive: true });

    writeFileSync(
      join(root, "content/v1/zh_CN/sdk/plugins/admin-console.md"),
      "# Admin Console\n\n## 概览\n\n平台后台核心插件。\n",
    );
    writeFileSync(
      join(root, "content/v1/zh_CN/plugins/overview.md"),
      "# 插件架构\n\n自定义插件开发指南。\n",
    );
    writeFileSync(join(root, "content/v0/zh/guide/index.md"), "# 简介\n\nv0 文档。\n");

    const outDir = join(root, "dist");
    await buildStaticSite(
      createDocsSite({
        title: "OpenRin",
        outDir,
        defaultVersion: "v1",
        defaultLocale: "zh",
        versions: [
          {
            id: "v1",
            label: "v1",
            badge: { zh: "最新", en: "Latest" },
            description: { zh: "多仓库边缘生态", en: "Multi-repo ecosystem" },
            rootDir: join(root, "content/v1"),
            landing: true,
            repoSources: [
              { prefix: "", repo: "openRin/Rin", branch: "main", docsPath: "docs", label: "openRin/Rin" },
              { prefix: "sdk", repo: "openRin/sdk", branch: "main", docsPath: "docs", label: "openRin/sdk" },
            ],
            locales: [
              {
                id: "zh",
                label: "简体中文",
                dir: "zh_CN",
                nav: V1_NAV,
                sidebar: {
                  sdk: [
                    {
                      text: "核心插件",
                      items: [{ text: "Admin Console", slug: "sdk/plugins/admin-console" }],
                    },
                  ],
                  plugins: [
                    {
                      text: "插件开发",
                      items: [{ text: "插件架构", slug: "plugins/overview" }],
                    },
                  ],
                },
                landing: {
                  title: "OpenRin",
                  tagline: "边缘生态",
                  actions: [],
                  features: [],
                },
              },
            ],
          },
          {
            id: "v0",
            label: "Legacy",
            badge: { zh: "归档", en: "Archived" },
            description: { zh: "历史归档版本", en: "Archived legacy docs" },
            rootDir: join(root, "content/v0"),
            isLegacy: true,
            landing: false,
            locales: [
              {
                id: "zh",
                label: "简体中文",
                dir: "zh",
                nav: V0_NAV,
                sidebar: [{ text: "指南", items: [{ text: "简介", slug: "guide" }] }],
              },
            ],
          },
        ],
      }),
    );

    const sdkHtml = readFileSync(join(outDir, "sdk/plugins/admin-console/index.html"), "utf8");

    // Row 2 horizontal tab bar & header repo pill are NOT rendered
    expect(sdkHtml).not.toContain("rin-header-tabs");
    expect(sdkHtml).not.toContain("rin-tabs-nav");
    expect(sdkHtml).not.toContain("rin-nav-link");
    expect(sdkHtml).not.toContain("rin-header-repo-pill");

    // Row 1 symmetric 3-column header + rich version dropdown ARE rendered
    expect(sdkHtml).toContain("rin-header-top-inner");
    expect(sdkHtml).toContain("rin-header-left");
    expect(sdkHtml).toContain("rin-header-center");
    expect(sdkHtml).toContain("rin-header-right");
    expect(sdkHtml).toContain("<span>v1</span>");
    expect(sdkHtml).toContain("v0 · Legacy");

    // Bottom doc source bar still shows repo provenance
    expect(sdkHtml).toContain("rin-doc-source-bar");
    expect(sdkHtml).toContain("openRin/sdk");

    // Sidebar RootToggle space switcher renders with exact 1 active space ("SDK 与核心")
    expect(sdkHtml).toContain("rin-space-switcher");
    expect(sdkHtml).toContain("rin-space-trigger");
    expect(sdkHtml).toContain("rin-space-menu");
    expect(sdkHtml).toContain('<span class="rin-space-trigger-title">SDK 与核心</span>');
    const activeSpaceOptions = [
      ...sdkHtml.matchAll(/<a [^>]*class="rin-space-option is-active"[^>]*>([\s\S]*?)<\/a>/g),
    ];
    expect(activeSpaceOptions.length).toBe(1);
    expect(activeSpaceOptions[0]![1]).toContain("SDK 与核心");
    expect(activeSpaceOptions[0]![1]).not.toContain("插件开发");

    // Mobile drawer includes all cross-section spaces ABOVE sidebar groups
    expect(sdkHtml).toContain("rin-mobile-spaces");
    const activeMobileSpaces = [
      ...sdkHtml.matchAll(/<a [^>]*class="rin-mobile-space-link is-active"[^>]*>([\s\S]*?)<\/a>/g),
    ];
    expect(activeMobileSpaces.length).toBe(1);
    expect(activeMobileSpaces[0]![1]).toContain("SDK 与核心");
    for (const item of V1_NAV) {
      expect(sdkHtml).toContain(item.text);
    }
    expect(sdkHtml.indexOf("rin-mobile-spaces")).toBeLessThan(
      sdkHtml.indexOf("rin-mobile-sidebar-section"),
    );

    // Landing page also renders clean single-row header without Row 2 tabs
    const landingHtml = readFileSync(join(outDir, "index.html"), "utf8");
    expect(landingHtml).toContain("rin-header-top-inner");
    expect(landingHtml).not.toContain("rin-header-tabs");
    expect(landingHtml).not.toContain("rin-header-repo-pill");

    // Legacy v0 page renders upgraded amber legacy badge
    const v0Html = readFileSync(join(outDir, "v0/guide/index.html"), "utf8");
    expect(v0Html).toContain("rin-legacy-badge");
    expect(v0Html).toContain("v0 · Legacy");
  });
});
