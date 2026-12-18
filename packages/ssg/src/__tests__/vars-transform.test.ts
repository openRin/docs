import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildStaticSite } from "../core/builder.ts";
import {
  DOCS_VARS_CLIENT_SNIPPET,
  serializeVarsClientConfig,
  VARS_INIT_SCRIPT,
} from "../docs/client-vars.ts";
import { createDocsSite } from "../docs/index.ts";
import type { DocsVariablesConfig } from "../docs/types.ts";
import { transformDocsVariablesHtml } from "../docs/vars-transform.ts";

const SAMPLE_VARS: DocsVariablesConfig = {
  storageKey: "openrin-docs-vars-v1",
  buttonLabel: "My Domain",
  title: "Customize Docs Variables",
  fields: [
    {
      key: "siteDomain",
      defaultValue: "blog.example.com",
      aliases: ["your-site.example", "blog.example"],
      label: "Site Domain",
      normalize: "host",
    },
    {
      key: "mediaDomain",
      defaultValue: "media.example.com",
      label: "Media Domain",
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
      ],
      label: "Workers Domain",
      normalize: "host",
    },
    {
      key: "statsDomain",
      defaultValue: "status.example.com",
      label: "Status Domain",
      normalize: "host",
    },
  ],
};

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("transformDocsVariablesHtml", () => {
  test("wraps placeholders in prose, inline code, and pre/code blocks without corrupting tags", () => {
    const input = [
      `<p>Point your domain <code>blog.example.com</code> and media host <code>media.example.com</code>.</p>`,
      `<p>Open <code>https://&lt;worker&gt;.&lt;subdomain&gt;.workers.dev/admin/setup</code>, <code>https://my-rin-blog.workers.dev/admin/setup</code>, or check status.example.com.</p>`,
      `<pre data-language="bash"><code>SITE_DOMAIN=blog.example.com\ncurl https://your-site.example/api/mcp\ncurl https://status.example.com/api/health</code></pre>`,
    ].join("\n");

    const out = transformDocsVariablesHtml(input, SAMPLE_VARS);

    expect(out).toContain(
      `<code><span class="rin-doc-var" data-rin-var="siteDomain" data-default="blog.example.com">blog.example.com</span></code>`,
    );
    expect(out).toContain(
      `<code><span class="rin-doc-var" data-rin-var="mediaDomain" data-default="media.example.com">media.example.com</span></code>`,
    );
    expect(out).toContain(
      `<code>https://<span class="rin-doc-var" data-rin-var="workerDomain" data-default="&lt;worker&gt;.&lt;subdomain&gt;.workers.dev">&lt;worker&gt;.&lt;subdomain&gt;.workers.dev</span>/admin/setup</code>`,
    );
    expect(out).toContain(
      `<code>https://<span class="rin-doc-var" data-rin-var="workerDomain" data-default="my-rin-blog.workers.dev">my-rin-blog.workers.dev</span>/admin/setup</code>`,
    );
    expect(out).toContain(
      `check <span class="rin-doc-var" data-rin-var="statsDomain" data-default="status.example.com">status.example.com</span>.`,
    );
    expect(out).toContain(
      `SITE_DOMAIN=<span class="rin-doc-var" data-rin-var="siteDomain" data-default="blog.example.com">blog.example.com</span>`,
    );
    expect(out).toContain(
      `curl https://<span class="rin-doc-var" data-rin-var="siteDomain" data-default="your-site.example">your-site.example</span>/api/mcp`,
    );
  });

  test("prefers longest match (blog.example.com before blog.example) and respects domain boundaries", () => {
    const input = `<p>Use blog.example.com, blog.example/, and keep blog.example.org untouched.</p>`;
    const out = transformDocsVariablesHtml(input, SAMPLE_VARS);

    expect(out).toContain(
      `<span class="rin-doc-var" data-rin-var="siteDomain" data-default="blog.example.com">blog.example.com</span>, `,
    );
    expect(out).toContain(
      `<span class="rin-doc-var" data-rin-var="siteDomain" data-default="blog.example">blog.example</span>/`,
    );
    expect(out).toContain(`keep blog.example.org untouched.`);
    expect(out).not.toContain(`>blog.example</span>.com`);
    expect(out).not.toContain(`>blog.example</span>.org`);
  });

  test("never corrupts attributes, comments, scripts, mermaid blocks, and never double-wraps", () => {
    const input = [
      `<!-- blog.example.com comment -->`,
      `<img src="https://media.example.com/hero.png" alt="blog.example.com" />`,
      `<pre data-language="mermaid"><code>graph LR\n  A[blog.example.com] --> B[media.example.com]</code></pre>`,
      `<script>var host="blog.example.com";</script>`,
      `<p>Visit blog.example.com now.</p>`,
    ].join("\n");

    const once = transformDocsVariablesHtml(input, SAMPLE_VARS);
    const twice = transformDocsVariablesHtml(once, SAMPLE_VARS);

    expect(once).toContain(`<!-- blog.example.com comment -->`);
    expect(once).toContain(`<img src="https://media.example.com/hero.png" alt="blog.example.com" />`);
    expect(once).toContain(`<pre data-language="mermaid"><code>graph LR\n  A[blog.example.com] --> B[media.example.com]</code></pre>`);
    expect(once).toContain(`<script>var host="blog.example.com";</script>`);
    expect(once).toContain(
      `<p>Visit <span class="rin-doc-var" data-rin-var="siteDomain" data-default="blog.example.com">blog.example.com</span> now.</p>`,
    );
    expect(twice).toBe(once);
  });

  test("stamps data-rin-var-href on anchor tags with variable hrefs safely", () => {
    const input = [
      `<p><a href="https://blog.example.com/admin">Admin on blog.example.com</a></p>`,
      `<p><a href="https://github.com/openRin/Rin">GitHub</a></p>`,
    ].join("\n");

    const out = transformDocsVariablesHtml(input, SAMPLE_VARS);

    expect(out).toContain(
      `<a href="https://blog.example.com/admin" data-rin-var-href="https://blog.example.com/admin">Admin on <span class="rin-doc-var" data-rin-var="siteDomain" data-default="blog.example.com">blog.example.com</span></a>`,
    );
    expect(out).toContain(`<a href="https://github.com/openRin/Rin">GitHub</a>`);
    expect(out).not.toContain(`github.com/openRin/Rin" data-rin-var-href`);
    // Idempotent on second pass
    expect(transformDocsVariablesHtml(out, SAMPLE_VARS)).toBe(out);
  });

  test("client scripts are syntactically valid JS", () => {
    expect(() => new Function(VARS_INIT_SCRIPT)).not.toThrow();
    expect(() => new Function(DOCS_VARS_CLIENT_SNIPPET)).not.toThrow();
  });

  test("client runtime normalizes URLs, live-updates spans & hrefs, persists to localStorage, and resets", () => {
    type Listener = (e: Record<string, unknown>) => void;
    class MockEl {
      attrs = new Map<string, string>();
      classes = new Set<string>();
      listeners = new Map<string, Listener[]>();
      textContent = "";
      value = "";
      hidden = false;
      disabled = false;
      classList = {
        add: (c: string) => this.classes.add(c),
        remove: (c: string) => this.classes.delete(c),
        contains: (c: string) => this.classes.has(c),
      };
      constructor(attrs: Record<string, string> = {}, text = "") {
        for (const [k, v] of Object.entries(attrs)) this.attrs.set(k, v);
        this.textContent = text;
      }
      getAttribute(k: string) {
        return this.attrs.get(k) ?? null;
      }
      setAttribute(k: string, v: string) {
        this.attrs.set(k, v);
      }
      removeAttribute(k: string) {
        this.attrs.delete(k);
      }
      hasAttribute(k: string) {
        return this.attrs.has(k);
      }
      addEventListener(ev: string, fn: Listener) {
        const list = this.listeners.get(ev) ?? [];
        list.push(fn);
        this.listeners.set(ev, list);
      }
      dispatch(ev: string, payload: Record<string, unknown> = {}) {
        for (const fn of this.listeners.get(ev) ?? []) fn(payload);
      }
      focus() {}
      select() {}
      querySelector(sel: string): MockEl | null {
        return this._qs?.(sel) ?? null;
      }
      querySelectorAll(sel: string): MockEl[] {
        return this._qsa?.(sel) ?? [];
      }
      _qs?: (sel: string) => MockEl | null;
      _qsa?: (sel: string) => MockEl[];
    }

    const storageMap = new Map<string, string>();
    const localStorage = {
      getItem: (k: string) => storageMap.get(k) ?? null,
      setItem: (k: string, v: string) => storageMap.set(k, v),
      removeItem: (k: string) => storageMap.delete(k),
    };

    const docEl = new MockEl();
    const modal = new MockEl({
      "data-rin-vars-modal": "true",
      "data-rin-vars-config": serializeVarsClientConfig(SAMPLE_VARS, false),
    });
    modal.hidden = true;
    const siteInput = new MockEl({ "data-rin-vars-input": "siteDomain" });
    const workerInput = new MockEl({ "data-rin-vars-input": "workerDomain" });
    const resetBtn = new MockEl({ "data-rin-vars-reset": "true" });
    const countBadge = new MockEl({ "data-rin-vars-count": "true" });
    const siteSpan = new MockEl(
      { "data-rin-var": "siteDomain", "data-default": "blog.example.com" },
      "blog.example.com",
    );
    const workerSpan = new MockEl(
      { "data-rin-var": "workerDomain", "data-default": "<worker>.<subdomain>.workers.dev" },
      "<worker>.<subdomain>.workers.dev",
    );
    const linkEl = new MockEl({
      href: "https://blog.example.com/api/mcp",
      "data-rin-var-href": "https://blog.example.com/api/mcp",
    });

    modal._qs = (sel) => {
      if (sel === "[data-rin-vars-reset]") return resetBtn;
      if (sel.includes("siteDomain")) return siteInput;
      if (sel.includes("workerDomain")) return workerInput;
      return null;
    };
    modal._qsa = (sel) => (sel === "[data-rin-vars-input]" ? [siteInput, workerInput] : []);

    const doc = {
      documentElement: docEl,
      body: { style: { overflow: "" } },
      activeElement: null,
      querySelector: (sel: string) => (sel === "[data-rin-vars-modal]" ? modal : null),
      querySelectorAll: (sel: string) => {
        if (sel === ".rin-doc-var[data-rin-var]") return [siteSpan, workerSpan];
        if (sel === "a[data-rin-var-href]") return [linkEl];
        if (sel === "[data-rin-vars-count]") return [countBadge];
        return [];
      },
      addEventListener: () => {},
    };
    const win = { addEventListener: () => {} };

    // 1. Run full client snippet
    new Function("document", "window", "localStorage", DOCS_VARS_CLIENT_SNIPPET)(
      doc,
      win,
      localStorage,
    );

    // 2. Paste full URLs into inputs and fire input + blur
    siteInput.value = "https://notes.alice.dev/posts";
    siteInput.dispatch("input");
    workerInput.value = "https://alice-blog.alice-sub.workers.dev/admin/setup";
    workerInput.dispatch("input");

    expect(siteSpan.textContent).toBe("notes.alice.dev");
    expect(siteSpan.classes.has("is-customized")).toBe(true);
    expect(workerSpan.textContent).toBe("alice-blog.alice-sub.workers.dev");
    expect(linkEl.getAttribute("href")).toBe("https://notes.alice.dev/api/mcp");
    expect(docEl.getAttribute("data-rin-vars-active")).toBe("true");
    expect(countBadge.textContent).toBe("2");
    expect(countBadge.hidden).toBe(false);
    expect(resetBtn.disabled).toBe(false);
    expect(JSON.parse(storageMap.get("openrin-docs-vars-v1")!)).toEqual({
      siteDomain: "notes.alice.dev",
      workerDomain: "alice-blog.alice-sub.workers.dev",
    });

    siteInput.dispatch("blur");
    workerInput.dispatch("blur");
    expect(siteInput.value).toBe("notes.alice.dev");
    expect(workerInput.value).toBe("alice-blog.alice-sub.workers.dev");

    // 3. Simulate fresh reload with zero-FOUC VARS_INIT_SCRIPT
    siteSpan.textContent = "blog.example.com";
    siteSpan.classes.clear();
    docEl.removeAttribute("data-rin-vars-active");
    new Function("document", "localStorage", VARS_INIT_SCRIPT)(doc, localStorage);
    expect(siteSpan.textContent).toBe("notes.alice.dev");
    expect(siteSpan.classes.has("is-customized")).toBe(true);
    expect(docEl.getAttribute("data-rin-vars-active")).toBe("true");

    // 4. Reset to defaults
    resetBtn.dispatch("click");
    expect(storageMap.has("openrin-docs-vars-v1")).toBe(false);
    expect(siteSpan.textContent).toBe("blog.example.com");
    expect(workerSpan.textContent).toBe("<worker>.<subdomain>.workers.dev");
    expect(linkEl.getAttribute("href")).toBe("https://blog.example.com/api/mcp");
    expect(docEl.getAttribute("data-rin-vars-active")).toBeNull();
    expect(resetBtn.disabled).toBe(true);
  });
});

describe("createDocsSite with variables config", () => {
  test("wraps doc HTML while keeping search.json clean plain text and rendering dialog UI", async () => {
    const root = mkdtempSync(join(tmpdir(), "rin-ssg-vars-"));
    tempDirs.push(root);

    const zhDir = join(root, "content/v1/zh_CN");
    const outDir = join(root, "dist");
    mkdirSync(zhDir, { recursive: true });

    writeFileSync(
      join(zhDir, "r2-mirror.md"),
      [
        "# 静态页面加速",
        "",
        "配置 `SITE_DOMAIN=blog.example.com` 与独立媒体域名 `media.example.com`。",
        "",
        "初始化请访问 `https://<worker>.<subdomain>.workers.dev/admin/setup`，状态页位于 `status.example.com`。",
        "",
        "```bash",
        "SITE_DOMAIN=blog.example.com bun run deploy",
        "```",
      ].join("\n"),
    );

    await buildStaticSite(
      createDocsSite({
        title: "OpenRin",
        outDir,
        defaultVersion: "v1",
        defaultLocale: "zh",
        variables: { zh: SAMPLE_VARS },
        versions: [
          {
            id: "v1",
            label: "v1",
            rootDir: join(root, "content/v1"),
            locales: [{ id: "zh", label: "简体中文", dir: "zh_CN" }],
          },
        ],
      }),
    );

    const html = readFileSync(join(outDir, "r2-mirror/index.html"), "utf8");
    expect(html).toContain(`<span class="rin-doc-var" data-rin-var="siteDomain" data-default="blog.example.com">blog.example.com</span>`);
    expect(html).toContain(`<span class="rin-doc-var" data-rin-var="mediaDomain" data-default="media.example.com">media.example.com</span>`);
    expect(html).toContain(`<span class="rin-doc-var" data-rin-var="workerDomain" data-default="&lt;worker&gt;.&lt;subdomain&gt;.workers.dev">&lt;worker&gt;.&lt;subdomain&gt;.workers.dev</span>`);
    expect(html).toContain(`<span class="rin-doc-var" data-rin-var="statsDomain" data-default="status.example.com">status.example.com</span>`);
    expect(html).toContain(`data-rin-vars-trigger="true"`);
    expect(html).toContain(`data-rin-vars-modal="true"`);
    expect(html).toContain(`openrin-docs-vars-v1`);

    const searchFile = readdirSync(join(outDir, "assets")).find((f) =>
      f.startsWith("search.v1.zh."),
    )!;
    const searchJson = readFileSync(join(outDir, "assets", searchFile), "utf8");
    expect(searchJson).toContain("blog.example.com");
    expect(searchJson).not.toContain("rin-doc-var");
    expect(searchJson).not.toContain("data-rin-var");

    const clientFile = readdirSync(join(outDir, "assets")).find(
      (f) => f.startsWith("docs.") && f.endsWith(".js"),
    )!;
    const clientJs = readFileSync(join(outDir, "assets", clientFile), "utf8");
    expect(clientJs).toContain("openrin-docs-vars-v1");
    expect(clientJs).toContain("data-rin-var-href");
    expect(() => new Function(clientJs)).not.toThrow();
  });
});
