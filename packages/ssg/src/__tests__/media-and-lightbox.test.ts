import { describe, expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildStaticSite } from "../core/builder.ts";
import { createDocsSite } from "../docs/index.ts";
import {
  type DocsImageManifest,
  transformDocsImagesHtml,
} from "../docs/media-transform.ts";

const SAMPLE_MANIFEST: DocsImageManifest = {
  "/screenshots/classic-home.webp": {
    width: 2880,
    height: 1800,
    defaultSrc: "/screenshots/classic-home-960w.webp",
    variants: [
      { width: 480, src: "/screenshots/classic-home-480w.webp" },
      { width: 960, src: "/screenshots/classic-home-960w.webp" },
      { width: 1440, src: "/screenshots/classic-home-1440w.webp" },
    ],
  },
};

describe("transformDocsImagesHtml", () => {
  test("rewrites manifest screenshots to responsive srcset and HD lightbox attrs", () => {
    const html = '<p><img src="/screenshots/classic-home.webp" alt="Rin Classic home"></p>';
    const out = transformDocsImagesHtml(html, SAMPLE_MANIFEST, "/");

    expect(out).toContain('src="/screenshots/classic-home-960w.webp"');
    expect(out).toContain(
      'srcset="/screenshots/classic-home-480w.webp 480w, /screenshots/classic-home-960w.webp 960w, /screenshots/classic-home-1440w.webp 1440w"',
    );
    expect(out).toContain('sizes="(max-width: 768px) calc(100vw - 3rem), 750px"');
    expect(out).toContain('width="2880"');
    expect(out).toContain('height="1800"');
    expect(out).toContain('loading="lazy"');
    expect(out).toContain('decoding="async"');
    expect(out).toContain('data-rin-original-src="/screenshots/classic-home.webp"');
    expect(out).toContain('data-rin-lightbox-target="true"');
  });

  test("respects non-root base paths for src, srcset, and original src", () => {
    const html = '<img src="/docs/screenshots/classic-home.webp" alt="Classic">';
    const out = transformDocsImagesHtml(html, SAMPLE_MANIFEST, "/docs/");

    expect(out).toContain('src="/docs/screenshots/classic-home-960w.webp"');
    expect(out).toContain(
      'srcset="/docs/screenshots/classic-home-480w.webp 480w, /docs/screenshots/classic-home-960w.webp 960w, /docs/screenshots/classic-home-1440w.webp 1440w"',
    );
    expect(out).toContain('data-rin-original-src="/docs/screenshots/classic-home.webp"');
  });

  test("skips code blocks and external badge images", () => {
    const html = [
      '<pre><code>&lt;img src="/screenshots/classic-home.webp"&gt;</code></pre>',
      '<pre><img src="/screenshots/classic-home.webp" alt="inside pre"></pre>',
      '<a href="https://example.com"><img src="https://img.shields.io/badge/test-ok-green"></a>',
      '<img src="https://deploy.workers.cloudflare.com/button" alt="Deploy">',
      '<img src="https://cdn.example.com/photo.png" alt="External photo">',
    ].join("");
    const out = transformDocsImagesHtml(html, SAMPLE_MANIFEST, "/");

    expect(out).toContain('<pre><img src="/screenshots/classic-home.webp" alt="inside pre"></pre>');
    expect(out).toContain('<img src="https://img.shields.io/badge/test-ok-green">');
    expect(out).toContain('<img src="https://deploy.workers.cloudflare.com/button" alt="Deploy">');
    expect(out).toContain(
      '<img src="https://cdn.example.com/photo.png" alt="External photo" loading="lazy" decoding="async">',
    );
  });
});

describe("buildStaticSite with docs screenshots and lightbox", () => {
  test("emits lightbox bundle, CSS styles, and responsive image HTML", async () => {
    const root = mkdtempSync(join(tmpdir(), "openrin-ssg-lightbox-"));
    try {
      const contentDir = join(root, "content", "zh_CN");
      const publicDir = join(root, "public");
      const shotsDir = join(publicDir, "screenshots");
      const outDir = join(root, "out");

      mkdirSync(contentDir, { recursive: true });
      mkdirSync(shotsDir, { recursive: true });

      writeFileSync(
        join(shotsDir, "manifest.json"),
        JSON.stringify(SAMPLE_MANIFEST, null, 2),
        "utf8",
      );
      writeFileSync(
        join(contentDir, "index.md"),
        "# 首页\n\n![Rin Classic 首页](/screenshots/classic-home.webp)\n",
        "utf8",
      );

      const site = createDocsSite({
        title: "OpenRin Test",
        outDir,
        publicDir,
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
      });

      const report = await buildStaticSite(site);
      expect(report.pageCount).toBeGreaterThan(0);

      const assets = readdirSync(join(outDir, "assets"));
      const lightboxFile = assets.find((f) => /^lightbox\.[a-f0-9]{8}\.js$/.test(f));
      const docsJsFile = assets.find((f) => /^docs\.[a-f0-9]{8}\.js$/.test(f));
      const cssFile = assets.find((f) => f.endsWith(".css"));

      expect(lightboxFile).toBeDefined();
      expect(docsJsFile).toBeDefined();
      expect(cssFile).toBeDefined();

      const docsJs = readFileSync(join(outDir, "assets", docsJsFile!), "utf8");
      expect(docsJs).toContain(`/assets/${lightboxFile!}`);

      const css = readFileSync(join(outDir, "assets", cssFile!), "utf8");
      expect(css).toContain(".rin-lightbox-dialog");
      expect(css).toMatch(/\.rin-lightbox-dialog\{[^}]*transition:opacity\s+(?:220ms|\.22s)\s+cubic-bezier\(0?\.22,\s*1,\s*0?\.36,\s*1\)/);
      expect(css).not.toMatch(/\.rin-lightbox-dialog\{[^}]*cubic-bezier\([^)]+\)\s+ease/);

      const html = readFileSync(join(outDir, "index.html"), "utf8");
      expect(html).toContain('src="/screenshots/classic-home-960w.webp"');
      expect(html).toContain('data-rin-original-src="/screenshots/classic-home.webp"');
      expect(html).toContain('data-rin-lightbox-target="true"');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
