import { describe, expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { v1EnLocale } from "../../../../config/v1-en.ts";
import { v1ZhLocale } from "../../../../config/v1-zh.ts";
import {
  extractScreenshotRefs,
  scanMarkdownContent,
  stripFencedCodeBlocks,
} from "../../../../scripts/check-docs-hygiene.ts";
import { buildStaticSite } from "../core/builder.ts";
import { buildDocsClientAsset } from "../docs/client.ts";
import { createDocsSite } from "../docs/index.ts";

function relativeLuminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function blendHex(fg: string, bg: string, alpha: number): string {
  const f = Number.parseInt(fg.slice(1), 16);
  const b = Number.parseInt(bg.slice(1), 16);
  const ch = (shift: number) =>
    Math.round(((f >> shift) & 255) * alpha + ((b >> shift) & 255) * (1 - alpha))
      .toString(16)
      .padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

function contrastRatio(a: string, b: string): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function extractToken(css: string, blockRe: RegExp, tokenName: string): string {
  const block = css.match(blockRe)?.[0];
  if (!block) throw new Error(`Missing CSS block for ${blockRe}`);
  const match = block.match(new RegExp(`${tokenName}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match?.[1]) throw new Error(`Missing token ${tokenName}`);
  return match[1].toLowerCase();
}

describe("docs a11y, accent contrast, motion, and anti-left-border styles", () => {
  test("preserves #fc466b brand accent and exposes WCAG AA semantic text/solid tokens", async () => {
    const root = mkdtempSync(join(tmpdir(), "openrin-ssg-a11y-"));
    try {
      mkdirSync(join(root, "content/zh_CN"), { recursive: true });
      writeFileSync(join(root, "content/zh_CN/index.md"), "# Home\n\n> Quoted text\n");

      const outDir = join(root, "out");
      const report = await buildStaticSite(
        createDocsSite({
          title: "OpenRin",
          outDir,
          defaultVersion: "v1",
          defaultLocale: "zh",
          versions: [
            {
              id: "v1",
              label: "v1",
              rootDir: join(root, "content"),
              locales: [{ id: "zh", label: "中文", dir: "zh_CN" }],
            },
          ],
        }),
      );

      const css = report.styles[0]!.css;

      // Light mode tokens
      const lightBlockRe = /:root\{[^}]*--rin-accent-text:[^}]*\}/;
      const lightBrand = extractToken(css, lightBlockRe, "--rin-accent");
      const lightText = extractToken(css, lightBlockRe, "--rin-accent-text");
      const lightSolid = extractToken(css, lightBlockRe, "--rin-accent-solid");
      const lightSolidHover = extractToken(css, lightBlockRe, "--rin-accent-solid-hover");
      const lightHover = extractToken(css, lightBlockRe, "--rin-accent-hover");
      const lightBodyText = extractToken(css, lightBlockRe, "--rin-text");
      const lightSubtleText = extractToken(css, lightBlockRe, "--rin-text-subtle");
      const lightSuccessSolid = extractToken(css, lightBlockRe, "--rin-success-solid");

      expect(lightBrand).toBe("#fc466b");
      expect(contrastRatio(lightBodyText, "#ffffff")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(lightBodyText, "#fafafa")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(lightSubtleText, "#ffffff")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(lightSubtleText, "#fafafa")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(lightSubtleText, "#f4f4f5")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio("#ffffff", lightSuccessSolid)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(lightText, "#ffffff")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(lightText, "#fafafa")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(lightText, "#f5f5f5")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(lightText, blendHex("#fc466b", "#ffffff", 0.12))).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(lightText, blendHex("#fc466b", "#ffffff", 0.2))).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio("#ffffff", lightSolid)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio("#ffffff", lightSolidHover)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(lightHover, "#ffffff")).toBeGreaterThanOrEqual(4.5);

      // Dark mode tokens
      const darkBlockRe = /:root\.dark,html\[data-color-mode="?dark"?\]\{[^}]*--rin-accent-text:[^}]*\}/;
      const darkBrand = extractToken(css, darkBlockRe, "--rin-accent");
      const darkText = extractToken(css, darkBlockRe, "--rin-accent-text");
      const darkSolid = extractToken(css, darkBlockRe, "--rin-accent-solid");
      const darkHover = extractToken(css, darkBlockRe, "--rin-accent-hover");
      const darkBodyText = extractToken(css, darkBlockRe, "--rin-text");
      const darkSubtleText = extractToken(css, darkBlockRe, "--rin-text-subtle");
      const darkSuccessSolid = extractToken(css, darkBlockRe, "--rin-success-solid");

      expect(darkBrand).toBe("#fc466b");
      expect(contrastRatio(darkBodyText, "#0c0c0e")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkBodyText, "#141418")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkBodyText, "#18181e")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkSubtleText, "#0c0c0e")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkSubtleText, "#141418")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkSubtleText, "#18181e")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkSubtleText, "#1b1b21")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio("#ffffff", darkSuccessSolid)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkText, "#0c0c0e")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkText, "#141418")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkText, "#18181e")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkText, "#333333")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkText, "#242428")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkText, "#1c1c1e")).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkText, blendHex("#fc466b", "#242428", 0.2))).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio("#ffffff", darkSolid)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(darkHover, "#333333")).toBeGreaterThanOrEqual(4.5);

      // Clean sans font stack (no serif/Linux-only Cantarell defaults)
      expect(css).not.toContain("Source Han Serif");
      expect(css).not.toContain("Cantarell");

      // Zero opacity:0 entrance animation blocking first paint
      expect(css).not.toContain("rinClassicAnvil");
      expect(css).not.toMatch(/\.rin-classic-show\{[^}]*opacity:\s*0/);
      expect(css).not.toMatch(/\.rin-docs-content\{[^}]*opacity:\s*0/);

      // Anti-left-border guard: zero docs-owned rules combine border-radius with border-left
      const stylesDir = join(import.meta.dir, "../docs/styles");
      for (const file of readdirSync(stylesDir).filter((f) => f.endsWith(".less"))) {
        const lessSrc = readFileSync(join(stylesDir, file), "utf8");
        expect(lessSrc).not.toMatch(/border-left\s*:/);
      }

      // Docs-owned rules use semantic tokens rather than raw --rin-accent for text/foreground.
      // Only upstream @openrin/ui `.rin-prose a` and `.rin-text[data-tone="accent"]` may remain
      // earlier in the cascade, both overridden below by docs.less rules.
      const rawTextAccentMatches = [...css.matchAll(/(?<![a-z-])color:\s*var\(--rin-accent\)(?![-a-z])/g)]
        .map((m) => css.slice(Math.max(0, m.index - 45), m.index + m[0].length));
      expect(
        rawTextAccentMatches.every(
          (ctx) => ctx.includes(".rin-prose a{") || ctx.includes('.rin-text[data-tone="accent"]{'),
        ),
      ).toBe(true);
      expect(css).toContain('.rin-text[data-tone="accent"]{color:var(--rin-accent-text)}');
      expect(css).toMatch(/\.rin-docs-prose a\{color:var\(--rin-accent-text\)/);
      expect(css).toMatch(/\.rin-btn-primary\{background:var\(--rin-accent-solid\)/);
      expect(css).toMatch(/\.rin-vars-done-btn\{[^}]*background:var\(--rin-accent-solid\)/);

      // Blockquote must not combine border-radius with a left accent border
      const bqMatch = css.match(/\.rin-docs-prose blockquote\{([^}]*)\}/);
      expect(bqMatch).not.toBeNull();
      expect(bqMatch![1]).not.toContain("border-left");
      expect(bqMatch![1]).toContain("border:1px solid");

      // Focus-visible rings exist across key interactive surfaces
      for (const selector of [
        ".rin-sidebar-link:focus-visible",
        ".rin-toc-link:focus-visible",
        ".rin-search-trigger:focus-visible",
        ".rin-search-item:focus-visible",
        ".rin-dropdown-item:focus-visible",
        ".rin-version-option:focus-visible",
        ".rin-space-option:focus-visible",
        ".rin-btn:focus-visible",
        ".rin-docs-prose a:focus-visible",
        ".rin-mode-switch button:focus-visible",
        ".rin-wizard-reset-btn:focus-visible",
        ".rin-wizard-pill-btn:focus-visible",
      ]) {
        expect(css).toContain(selector);
      }

      // Global reduced-motion rule disables animations and transitions
      expect(css).toMatch(
        /@media \(prefers-reduced-motion:reduce\)\{html\{scroll-behavior:auto\}\*,\*::before,\*::after\{[^}]*animation-duration:0?\.01ms\s*!important[^}]*transition-duration:0?\.01ms\s*!important/,
      );

      // Client bundle includes focus trap, Escape handling, and focus return for both modals
      const clientFile = readdirSync(join(outDir, "assets")).find((f) => /^docs\.[a-f0-9]+\.js$/.test(f));
      expect(clientFile).toBeDefined();
      const clientJs = readFileSync(join(outDir, "assets", clientFile!), "utf8");
      expect(clientJs).toContain("function trapFocus(e,container)");
      expect(clientJs).toContain("lastSearchFocus");
      expect(clientJs).toContain("lastVarsFocus");
      expect(clientJs).toContain("trapFocus(e,modal)");
      expect(clientJs).toContain("trapFocus(e,varsModal)");
      expect(clientJs).toContain("stopImmediatePropagation");
      expect(() => new Function(clientJs)).not.toThrow();
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test("focus trap and Escape return helpers execute cleanly", () => {
    const asset = buildDocsClientAsset("/", false);
    expect(asset.content).toContain("function getFocusable(container)");
    expect(asset.content).toContain("function trapFocus(e,container)");
    expect(asset.content).toContain('e.key==="Tab"');
    expect(asset.content).toContain("ret.isConnected&&typeof ret.focus===\"function\"");
    expect(() => new Function(asset.content)).not.toThrow();
  });
});

describe("check-docs-hygiene helpers", () => {
  test("stripFencedCodeBlocks removes backtick and tilde fences while preserving line numbers", () => {
    const input = [
      "line 1 prose",
      "```md",
      "peace 1.0.1-alpha.1",
      "![demo](/screenshots/fake.webp)",
      "```",
      "line 6 prose",
      "~~~~html",
      "```nested```",
      '<img src="/screenshots/nested.webp">',
      "~~~~",
      "line 11 prose with `inline` code",
    ].join("\n");

    const stripped = stripFencedCodeBlocks(input).split("\n");
    expect(stripped).toHaveLength(11);
    expect(stripped[0]).toBe("line 1 prose");
    expect(stripped[1]).toBe("");
    expect(stripped[2]).toBe("");
    expect(stripped[3]).toBe("");
    expect(stripped[4]).toBe("");
    expect(stripped[5]).toBe("line 6 prose");
    expect(stripped[6]).toBe("");
    expect(stripped[7]).toBe("");
    expect(stripped[8]).toBe("");
    expect(stripped[9]).toBe("");
    expect(stripped[10]).toBe("line 11 prose with `inline` code");
  });

  test("stripFencedCodeBlocks does not treat inline triple-backtick code as a fence opener", () => {
    const input = "Use ```inline``` here\npeace leak on line 2";
    const stripped = stripFencedCodeBlocks(input);
    expect(stripped).toBe(input);
  });

  test("scanMarkdownContent ignores leaks in fenced code blocks and reports exact prose line numbers", () => {
    const md = [
      "# Title",
      "",
      "```bash",
      "# legacy peace example 1.0.1-dev.123",
      "```",
      "",
      "Real prose mentioning peace and 1.0.1-alpha2.",
    ].join("\n");

    const violations = scanMarkdownContent("zh_CN/test.md", md);
    expect(violations).toEqual([
      {
        file: "zh_CN/test.md",
        line: 7,
        ruleId: "internal-dev-version",
        match: "1.0.1-alpha2",
      },
      {
        file: "zh_CN/test.md",
        line: 7,
        ruleId: "legacy-private-repo",
        match: "peace",
      },
    ]);
  });

  test("extractScreenshotRefs matches Markdown and HTML img tags case-insensitively and skips code fences", () => {
    const md = [
      "![home](/screenshots/classic-home.webp)",
      '![upper](/Screenshots/plugin-showcase-landing.WEBP "Landing")',
      '<img alt="a" src="/screenshots/plugin-polls-admin.webp">',
      "<IMG SRC='/SCREENSHOTS/plugin-now-public.webp?v=1' loading='lazy' />",
      "<img src=/screenshots/plugin-tags-public.webp alt=tags>",
      "```md",
      "![ignored](/screenshots/ignored-md.webp)",
      '<img src="/screenshots/ignored-html.webp">',
      "```",
    ].join("\n");

    expect(extractScreenshotRefs(md)).toEqual([
      "/screenshots/classic-home.webp",
      "/Screenshots/plugin-showcase-landing.WEBP",
      "/screenshots/plugin-polls-admin.webp",
      "/SCREENSHOTS/plugin-now-public.webp",
      "/screenshots/plugin-tags-public.webp",
    ]);
  });
});

describe("ecosystem config parity", () => {
  test("includes Product Showcase in landing.projects[3] and ecosystem nav descriptions", () => {
    expect(v1ZhLocale.landing?.projects?.[3]?.description).toContain("产品展示与落地页");
    expect(v1EnLocale.landing?.projects?.[3]?.description).toContain("Product Showcase");

    const zhEcoNav = v1ZhLocale.nav?.find((n) => n.activeMatch === "ecosystem");
    const enEcoNav = v1EnLocale.nav?.find((n) => n.activeMatch === "ecosystem");
    for (const term of ["Mailbox", "留言板", "近况", "博客名片", "投票", "下载", "产品展示", "Shiue"]) {
      expect(zhEcoNav?.description).toContain(term);
    }
    for (const term of ["Mailbox", "Guestbook", "Now & Uses", "Blog Cards", "Polls", "Downloads", "Product Showcase", "Shiue"]) {
      expect(enEcoNav?.description).toContain(term);
    }
  });
});
