import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildStaticSite } from "../core/builder.ts";
import { DOCS_VARS_CLIENT_SNIPPET, serializeVarsClientConfig } from "../docs/client-vars.ts";
import { DOCS_WIZARD_CLIENT_SNIPPET } from "../docs/client-wizard.ts";
import {
  buildCloudflareTokenUrl,
  buildGithubSecretsUrl,
  buildGithubVariablesUrl,
  buildGithubWorkflowUrl,
  buildSetupUrl,
  CF_ACCOUNT_ID_URL,
  CF_AUTO_PREFILLED_PERMISSION_DETAILS,
  CF_MANUAL_PERMISSION_DETAILS,
  CF_R2_DASH_URL,
  CF_WORKERS_DASH_URL,
  MINIMAL_CF_PERMISSIONS,
  normalizeGithubRepo,
  RECOMMENDED_CF_PERMISSIONS,
  splitArticleIntro,
  TEMPLATE_GENERATE_URL,
} from "../docs/deploy-wizard.ts";
import { createDocsSite } from "../docs/index.ts";

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("buildCloudflareTokenUrl", () => {
  test("encodes exact official permissionGroupKeys JSON for minimal mode", () => {
    const url = new URL(buildCloudflareTokenUrl("minimal"));
    expect(url.origin + url.pathname).toBe("https://dash.cloudflare.com/profile/api-tokens");
    expect(url.searchParams.get("accountId")).toBe("*");
    expect(url.searchParams.get("zoneId")).toBe("all");
    expect(url.searchParams.get("name")).toBe("Rin Deploy (Minimal)");

    const rawKeys = url.searchParams.get("permissionGroupKeys");
    expect(rawKeys).toBeTruthy();
    expect(JSON.parse(rawKeys!)).toEqual([
      { key: "workers_scripts", type: "edit" },
      { key: "d1", type: "edit" },
      { key: "queues", type: "edit" },
      { key: "account_settings", type: "read" },
    ]);
    expect(MINIMAL_CF_PERMISSIONS).toHaveLength(4);
  });

  test("encodes exact official permissionGroupKeys JSON for recommended mode without unsupported keys", () => {
    const url = new URL(buildCloudflareTokenUrl("recommended"));
    expect(url.origin + url.pathname).toBe("https://dash.cloudflare.com/profile/api-tokens");
    expect(url.searchParams.get("accountId")).toBe("*");
    expect(url.searchParams.get("zoneId")).toBe("all");
    expect(url.searchParams.get("name")).toBe("Rin Deploy (Recommended)");

    const rawKeys = url.searchParams.get("permissionGroupKeys");
    expect(rawKeys).toBeTruthy();
    const parsed = JSON.parse(rawKeys!) as Array<{ key: string; type: string }>;
    expect(parsed).toEqual([
      { key: "workers_scripts", type: "edit" },
      { key: "d1", type: "edit" },
      { key: "queues", type: "edit" },
      { key: "account_settings", type: "read" },
      { key: "workers_r2", type: "edit" },
      { key: "zone", type: "read" },
      { key: "workers_routes", type: "edit" },
      { key: "dns", type: "edit" },
      { key: "cache", type: "purge" },
    ]);
    expect(RECOMMENDED_CF_PERMISSIONS).toHaveLength(9);
    const keySet = new Set(parsed.map((item) => item.key));
    expect(keySet.has("cache_rules")).toBe(false);
    expect(keySet.has("transform_rules")).toBe(false);
  });

  test("keeps auto-prefilled and manual permission metadata aligned with official short keys", () => {
    expect(CF_AUTO_PREFILLED_PERMISSION_DETAILS.map((p) => ({ key: p.key, type: p.type }))).toEqual(
      [...RECOMMENDED_CF_PERMISSIONS],
    );
    expect(CF_AUTO_PREFILLED_PERMISSION_DETAILS.find((p) => p.key === "workers_r2")?.verifyOnForm).toBe(true);
    expect(CF_MANUAL_PERMISSION_DETAILS.map((p) => p.key)).toEqual(["cache_rules", "transform_rules"]);
    expect(CF_MANUAL_PERMISSION_DETAILS.every((p) => p.manualAdd && p.recommendedOnly)).toBe(true);
  });
});

describe("normalizeGithubRepo", () => {
  test("normalizes valid owner/repo strings and full GitHub URLs", () => {
    expect(normalizeGithubRepo("alice/my-blog")).toBe("alice/my-blog");
    expect(normalizeGithubRepo("  alice/my-blog/  ")).toBe("alice/my-blog");
    expect(normalizeGithubRepo("https://github.com/alice/my-blog.git")).toBe("alice/my-blog");
    expect(normalizeGithubRepo("https://github.com/alice/my-blog/")).toBe("alice/my-blog");
    expect(normalizeGithubRepo("http://www.github.com/alice/my.blog_1?tab=readme")).toBe(
      "alice/my.blog_1",
    );
    expect(normalizeGithubRepo("github.com/alice/my-blog")).toBe("alice/my-blog");
    expect(normalizeGithubRepo("git@github.com:alice/my-blog.git")).toBe("alice/my-blog");
  });

  test("rejects invalid or non-GitHub inputs cleanly", () => {
    expect(normalizeGithubRepo("")).toBeNull();
    expect(normalizeGithubRepo("   ")).toBeNull();
    expect(normalizeGithubRepo("alice")).toBeNull();
    expect(normalizeGithubRepo("alice/")).toBeNull();
    expect(normalizeGithubRepo("/my-blog")).toBeNull();
    expect(normalizeGithubRepo("alice/my-blog/settings")).toBeNull();
    expect(normalizeGithubRepo("https://gitlab.com/alice/my-blog")).toBeNull();
    expect(normalizeGithubRepo("-bad-owner/repo")).toBeNull();
    expect(normalizeGithubRepo("alice/..")).toBeNull();
    expect(normalizeGithubRepo("javascript:alert(1)")).toBeNull();
    expect(normalizeGithubRepo("alice/my blog")).toBeNull();
  });
});

describe("wizard URL builders and intro splitter", () => {
  test("builds GitHub settings, workflow, and Admin Setup URLs", () => {
    expect(buildGithubSecretsUrl("alice/my-blog")).toBe(
      "https://github.com/alice/my-blog/settings/secrets/actions",
    );
    expect(buildGithubVariablesUrl("alice/my-blog")).toBe(
      "https://github.com/alice/my-blog/settings/variables/actions",
    );
    expect(buildGithubWorkflowUrl("alice/my-blog")).toBe(
      "https://github.com/alice/my-blog/actions/workflows/deploy.yml",
    );
    expect(buildSetupUrl("recommended", "https://notes.alice.dev/")).toBe(
      "https://notes.alice.dev/admin/setup",
    );
    expect(buildSetupUrl("minimal")).toBeNull();
  });

  test("splits H1 + intro paragraph cleanly for wizard insertion", () => {
    const html = `<h1>快速开始</h1>\n<p>介绍段落。</p>\n<h2>部署</h2><p>正文。</p>`;
    const res = splitArticleIntro(html);
    expect(res.introHtml).toBe(`<h1>快速开始</h1>\n<p>介绍段落。</p>`);
    expect(res.bodyHtml.trim()).toBe(`<h2>部署</h2><p>正文。</p>`);
  });

  test("client wizard snippet is syntactically valid JavaScript", () => {
    expect(() => new Function(DOCS_WIZARD_CLIENT_SNIPPET)).not.toThrow();
  });

  test("client runtime syncs bidirectionally with openrin-docs-vars-v1, switches modes, and normalizes repo URLs", () => {
    type Listener = (e: Record<string, unknown>) => void;
    class MockEl {
      attrs = new Map<string, string>();
      classes = new Set<string>();
      listeners = new Map<string, Listener[]>();
      textContent = "";
      value = "";
      hidden = false;
      disabled = false;
      offsetWidth = 100;
      classList = {
        add: (...cs: string[]) => cs.forEach((c) => this.classes.add(c)),
        remove: (...cs: string[]) => cs.forEach((c) => this.classes.delete(c)),
        toggle: (c: string, force?: boolean) => {
          const next = force === undefined ? !this.classes.has(c) : Boolean(force);
          if (next) this.classes.add(c);
          else this.classes.delete(c);
        },
        contains: (c: string) => this.classes.has(c),
      };
      constructor(attrs: Record<string, string> = {}, text = "") {
        for (const [k, v] of Object.entries(attrs)) this.attrs.set(k, v);
        this.textContent = text;
      }
      getAttribute(k: string) { return this.attrs.get(k) ?? null; }
      setAttribute(k: string, v: string) { this.attrs.set(k, v); }
      removeAttribute(k: string) { this.attrs.delete(k); }
      hasAttribute(k: string) { return this.attrs.has(k); }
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
      scrollIntoView() {}
      querySelector(sel: string): MockEl | null { return this._qs?.(sel) ?? null; }
      querySelectorAll(sel: string): MockEl[] { return this._qsa?.(sel) ?? []; }
      _qs?: (sel: string) => MockEl | null;
      _qsa?: (sel: string) => MockEl[];
    }

    const storageMap = new Map<string, string>();
    const localStorage = {
      getItem: (k: string) => storageMap.get(k) ?? null,
      setItem: (k: string, v: string) => storageMap.set(k, v),
      removeItem: (k: string) => storageMap.delete(k),
    };
    const winListeners = new Map<string, Listener[]>();
    const win = {
      addEventListener: (ev: string, fn: Listener) => {
        const list = winListeners.get(ev) ?? [];
        list.push(fn);
        winListeners.set(ev, list);
      },
      dispatchEvent: (e: { type: string; detail?: unknown }) => {
        for (const fn of winListeners.get(e.type) ?? []) fn(e as unknown as Record<string, unknown>);
      },
    };
    class MockCustomEvent {
      type: string;
      detail: unknown;
      constructor(type: string, init?: { detail?: unknown }) {
        this.type = type;
        this.detail = init?.detail;
      }
    }

    const varsCfg = {
      storageKey: "openrin-docs-vars-v1",
      fields: [
        { key: "siteDomain", defaultValue: "blog.example.com", label: "Site Domain", normalize: "host" as const },
        {
          key: "workerDomain",
          defaultValue: "<worker>.<subdomain>.workers.dev",
          label: "Workers Domain",
          normalize: "host" as const,
        },
      ],
    };
    const modal = new MockEl({
      "data-rin-vars-modal": "true",
      "data-rin-vars-config": serializeVarsClientConfig(varsCfg, false),
    });
    modal.hidden = true;
    const modalSiteInp = new MockEl({ "data-rin-vars-input": "siteDomain" });
    const modalWorkerInp = new MockEl({ "data-rin-vars-input": "workerDomain" });
    modal._qs = () => null;
    modal._qsa = (s) => (s === "[data-rin-vars-input]" ? [modalSiteInp, modalWorkerInp] : []);

    const docVarSite = new MockEl({ "data-rin-var": "siteDomain", "data-default": "blog.example.com" }, "blog.example.com");
    const countBadge = new MockEl({ "data-rin-vars-count": "true" });

    const wiz = new MockEl({
      "data-rin-deploy-wizard": "true",
      "data-rin-wizard-config": JSON.stringify({
        isZh: false,
        wizardStorageKey: "openrin-deploy-wizard-v1",
        varsStorageKey: "openrin-docs-vars-v1",
        defaultSiteDomain: "blog.example.com",
        minimalTokenUrl: buildCloudflareTokenUrl("minimal"),
        recommendedTokenUrl: buildCloudflareTokenUrl("recommended"),
        minimalPermCount: 4,
        recommendedPermCount: 9,
        manualPermCount: 2,
      }),
    });
    const wizDomainInp = new MockEl({ "data-rin-wizard-input": "siteDomain" });
    const wizRepoInp = new MockEl({ "data-rin-wizard-input": "githubRepo" });
    const repoStatus = new MockEl({ "data-rin-wizard-repo-status": "true" }, "Fill repo");
    const tokenLink = new MockEl({ "data-rin-wizard-token-link": "true" });
    const tokenLabel = new MockEl({ "data-rin-wizard-token-label": "true" });
    const permsSummary = new MockEl({ "data-rin-wizard-perms-summary": "true" });
    const manualNotice = new MockEl({
      "data-rin-wizard-manual-notice": "true",
      "data-rin-wizard-recommended-only": "true",
    });
    const setupLink = new MockEl({ "data-rin-wizard-setup-link": "true", "data-rin-wizard-recommended-only": "true" });
    const setupUrlEl = new MockEl({ "data-rin-wizard-setup-url": "true" });
    const cfDashLink = new MockEl({ "data-rin-wizard-cf-dash-link": "true", "data-rin-wizard-minimal-only": "true" });
    cfDashLink.hidden = true;
    const minimalInfoNote = new MockEl({ "data-rin-wizard-minimal-only": "true" });
    minimalInfoNote.hidden = true;
    const domainValEl = new MockEl({ "data-rin-wizard-value": "siteDomain" }, "blog.example.com");
    const progressEl = new MockEl({ "data-rin-wizard-progress": "true" });
    const resetBtn = new MockEl({ "data-rin-wizard-reset": "true" });
    const recBtn = new MockEl({ "data-rin-wizard-mode": "recommended" });
    const minBtn = new MockEl({ "data-rin-wizard-mode": "minimal" });
    const secretsLink = new MockEl({ "data-rin-wizard-repo-link": "secrets" });
    const varsLink = new MockEl({ "data-rin-wizard-repo-link": "variables" });
    const workflowLink = new MockEl({ "data-rin-wizard-repo-link": "workflow" });
    const varsBlock = new MockEl({ "data-rin-wizard-recommended-only": "true" });
    const step1Toggle = new MockEl({ "data-rin-wizard-step-toggle": "1" });
    const step1Li = new MockEl({ "data-rin-wizard-step": "1" });

    wiz._qs = (sel) => {
      if (sel === '[data-rin-wizard-input="siteDomain"]') return wizDomainInp;
      if (sel === '[data-rin-wizard-input="githubRepo"]') return wizRepoInp;
      if (sel === "[data-rin-wizard-repo-status]") return repoStatus;
      if (sel === "[data-rin-wizard-token-link]") return tokenLink;
      if (sel === "[data-rin-wizard-token-label]") return tokenLabel;
      if (sel === "[data-rin-wizard-perms-summary]") return permsSummary;
      if (sel === "[data-rin-wizard-setup-link]") return setupLink;
      if (sel === "[data-rin-wizard-setup-url]") return setupUrlEl;
      if (sel === '[data-rin-wizard-value="siteDomain"]') return domainValEl;
      if (sel === "[data-rin-wizard-progress]") return progressEl;
      if (sel === "[data-rin-wizard-reset]") return resetBtn;
      if (sel === '[data-rin-wizard-step="1"]') return step1Li;
      if (sel === '[data-rin-wizard-step-toggle="1"]') return step1Toggle;
      return null;
    };
    wiz._qsa = (sel) => {
      if (sel === "[data-rin-wizard-mode]") return [recBtn, minBtn];
      if (sel === "[data-rin-wizard-repo-link]") return [secretsLink, varsLink, workflowLink];
      if (sel === "[data-rin-wizard-recommended-only]") return [manualNotice, varsBlock, setupLink];
      if (sel === "[data-rin-wizard-minimal-only]") return [minimalInfoNote, cfDashLink];
      if (sel === "[data-rin-wizard-step-toggle]") return [step1Toggle];
      return [];
    };

    const doc = {
      documentElement: new MockEl(),
      body: { style: { overflow: "" } },
      activeElement: null,
      querySelector: (sel: string) => {
        if (sel === "[data-rin-vars-modal]") return modal;
        if (sel === "[data-rin-deploy-wizard]") return wiz;
        return null;
      },
      querySelectorAll: (sel: string) => {
        if (sel === ".rin-doc-var[data-rin-var]") return [docVarSite];
        if (sel === "[data-rin-vars-count]") return [countBadge];
        return [];
      },
      addEventListener: () => {},
    };

    new Function("document", "window", "localStorage", "CustomEvent", DOCS_VARS_CLIENT_SNIPPET)(
      doc,
      win,
      localStorage,
      MockCustomEvent,
    );
    new Function("document", "window", "localStorage", "CustomEvent", "navigator", DOCS_WIZARD_CLIENT_SNIPPET)(
      doc,
      win,
      localStorage,
      MockCustomEvent,
      {},
    );

    // 1. Wizard Site Domain -> syncs to localStorage, docs prose var, header count, Step 4 pill, Step 5 URL
    wizDomainInp.value = "https://notes.alice.dev/";
    wizDomainInp.dispatch("input");
    expect(docVarSite.textContent).toBe("notes.alice.dev");
    expect(countBadge.textContent).toBe("1");
    expect(domainValEl.textContent).toBe("notes.alice.dev");
    expect(setupLink.getAttribute("href")).toBe("https://notes.alice.dev/admin/setup");
    expect(setupUrlEl.classes.has("is-customized")).toBe(true);

    // 2. Wizard GitHub URL -> normalizes & activates all 3 GitHub links
    wizRepoInp.value = "https://github.com/alice/my-blog.git";
    wizRepoInp.dispatch("input");
    wizRepoInp.dispatch("blur");
    expect(wizRepoInp.value).toBe("alice/my-blog");
    expect(secretsLink.getAttribute("href")).toBe("https://github.com/alice/my-blog/settings/secrets/actions");
    expect(varsLink.getAttribute("href")).toBe("https://github.com/alice/my-blog/settings/variables/actions");
    expect(workflowLink.getAttribute("href")).toBe("https://github.com/alice/my-blog/actions/workflows/deploy.yml");

    // 3. Switch to Minimal -> token URL uses 4 perms, hides manual-add/R2 notice, Variables & direct setup link, reveals Cloudflare Dashboard CTA & info note
    expect(manualNotice.hidden).toBe(false);
    expect(tokenLabel.textContent).toBe("Create Pre-filled Token (Recommended · 9 pre-filled)");
    expect(permsSummary.textContent).toBe("View 9 pre-filled permissions (+ 2 manual)");

    minBtn.dispatch("click");
    expect(tokenLink.getAttribute("href")).toBe(buildCloudflareTokenUrl("minimal"));
    expect(tokenLabel.textContent).toBe("Create Pre-filled Token (Minimal · 4 perms)");
    expect(permsSummary.textContent).toBe("View 4 pre-filled permissions");
    expect(manualNotice.hidden).toBe(true);
    expect(varsBlock.hidden).toBe(true);
    expect(setupLink.hidden).toBe(true);
    expect(minimalInfoNote.hidden).toBe(false);
    expect(cfDashLink.hidden).toBe(false);
    expect(setupLink.getAttribute("href")).not.toContain("workers.dev");

    // 4. Switch back to Recommended & Header Vars Modal edits Site Domain -> syncs back into Wizard input & Step 5 setup URL
    recBtn.dispatch("click");
    expect(manualNotice.hidden).toBe(false);
    expect(setupLink.hidden).toBe(false);
    expect(cfDashLink.hidden).toBe(true);
    modalSiteInp.value = "https://blog.alice.dev/";
    modalSiteInp.dispatch("input");
    expect(wizDomainInp.value).toBe("blog.alice.dev");
    expect(setupLink.getAttribute("href")).toBe("https://blog.alice.dev/admin/setup");

    // 5. Step completion toggle & reset
    step1Toggle.dispatch("click");
    expect(step1Li.classes.has("is-done")).toBe(true);
    expect(progressEl.textContent).toBe("1 / 5 done");
    resetBtn.dispatch("click");
    expect(step1Li.classes.has("is-done")).toBe(false);
    expect(progressEl.textContent).toBe("0 / 5 done");
    expect(secretsLink.getAttribute("aria-disabled")).toBe("true");
  });
});

describe("DeployWizard mounting in createDocsSite", () => {
  test("renders on guide/quick-start and en/guide/quick-start only (and never on other or legacy pages)", async () => {
    const root = mkdtempSync(join(tmpdir(), "openrin-wizard-test-"));
    tempDirs.push(root);

    const v1Dir = join(root, "v1");
    const v0Dir = join(root, "v0");
    const outDir = join(root, "out");

    mkdirSync(join(v1Dir, "zh_CN/guide"), { recursive: true });
    mkdirSync(join(v1Dir, "en_US/guide"), { recursive: true });
    mkdirSync(join(v0Dir, "zh/guide"), { recursive: true });

    writeFileSync(
      join(v1Dir, "zh_CN/guide/quick-start.md"),
      "# 快速开始\n\n免费版 Cloudflare 即可部署。\n\n## 部署到 Cloudflare\n\n访问 `blog.example.com`。\n",
    );
    writeFileSync(
      join(v1Dir, "zh_CN/guide/deploy.md"),
      "# 部署指南\n\n完整部署说明。\n",
    );
    writeFileSync(
      join(v1Dir, "en_US/guide/quick-start.md"),
      "# Quick Start\n\nRuns on Cloudflare free tier.\n\n## Deploy to Cloudflare\n\nVisit `blog.example.com`.\n",
    );
    writeFileSync(
      join(v1Dir, "en_US/guide/deploy.md"),
      "# Deploy Guide\n\nFull deploy walkthrough.\n",
    );
    writeFileSync(
      join(v0Dir, "zh/guide/quick-start.md"),
      "# 快速开始\n\nLegacy v0 docs.\n",
    );

    const site = createDocsSite({
      title: "OpenRin",
      outDir,
      defaultVersion: "v1",
      defaultLocale: "zh",
      deployWizardSlugs: ["guide/quick-start"],
      versions: [
        {
          id: "v1",
          label: "v1",
          rootDir: v1Dir,
          locales: [
            {
              id: "zh",
              label: "简体中文",
              dir: "zh_CN",
              sidebar: [
                {
                  text: "开始使用",
                  items: [
                    { text: "快速开始", slug: "guide/quick-start" },
                    { text: "部署指南", slug: "guide/deploy" },
                  ],
                },
              ],
            },
            {
              id: "en",
              label: "English",
              dir: "en_US",
              sidebar: [
                {
                  text: "Getting Started",
                  items: [
                    { text: "Quick Start", slug: "guide/quick-start" },
                    { text: "Deploy Guide", slug: "guide/deploy" },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: "v0",
          label: "Legacy",
          isLegacy: true,
          rootDir: v0Dir,
          locales: [
            {
              id: "zh",
              label: "简体中文",
              dir: "zh",
              sidebar: [{ text: "指南", items: [{ text: "快速开始", slug: "guide/quick-start" }] }],
            },
          ],
        },
      ],
    });

    await buildStaticSite(site);

    const zhQuickStart = readFileSync(join(outDir, "guide/quick-start/index.html"), "utf8");
    const enQuickStart = readFileSync(join(outDir, "en/guide/quick-start/index.html"), "utf8");
    const zhDeploy = readFileSync(join(outDir, "guide/deploy/index.html"), "utf8");
    const enDeploy = readFileSync(join(outDir, "en/guide/deploy/index.html"), "utf8");
    const legacyQuickStart = readFileSync(join(outDir, "v0/guide/quick-start/index.html"), "utf8");

    expect(zhQuickStart).toContain(`data-rin-deploy-wizard="true"`);
    expect(zhQuickStart).toContain("快速部署向导");
    expect(zhQuickStart).toContain(TEMPLATE_GENERATE_URL);
    expect(zhQuickStart).toContain(CF_ACCOUNT_ID_URL);
    expect(zhQuickStart).toContain(CF_R2_DASH_URL);
    expect(zhQuickStart).toContain(CF_WORKERS_DASH_URL);
    expect(zhQuickStart).toContain("CLOUDFLARE_API_TOKEN");
    expect(zhQuickStart).toContain("CLOUDFLARE_ACCOUNT_ID");
    expect(zhQuickStart).toContain("SITE_DOMAIN");
    expect(zhQuickStart).toContain("SITE_BUCKET");
    expect(zhQuickStart).toContain(`data-rin-wizard-manual-notice="true"`);
    expect(zhQuickStart).toContain("区域 · 缓存规则 (Cache Rules) · 编辑");
    expect(zhQuickStart).toContain("区域 · 转换规则 (Transform Rules) · 编辑");
    expect(zhQuickStart).toContain("无需手动创建 R2 存储桶或绑定 Worker");
    expect(zhQuickStart).toContain("切勿粘贴到文档站");
    expect(zhQuickStart).toContain("Cloudflare Workers &amp; Pages 控制台");
    expect(zhQuickStart).toContain("https://&lt;worker&gt;.&lt;subdomain&gt;.workers.dev");
    expect(zhQuickStart).not.toContain("my-rin-blog.workers.dev");
    expect(zhQuickStart).not.toContain(`data-rin-wizard-input="workerName"`);
    expect(zhQuickStart).not.toContain("%22cache_rules%22");
    expect(zhQuickStart).not.toContain("%22transform_rules%22");
    const introIdx = zhQuickStart.indexOf(`rin-docs-prose-intro`);
    const wizardIdx = zhQuickStart.indexOf(`data-rin-deploy-wizard="true"`);
    const bodyIdx = zhQuickStart.indexOf(`rin-docs-prose-body`);
    expect(introIdx).toBeGreaterThan(-1);
    expect(wizardIdx).toBeGreaterThan(introIdx);
    expect(bodyIdx).toBeGreaterThan(wizardIdx);

    expect(enQuickStart).toContain(`data-rin-deploy-wizard="true"`);
    expect(enQuickStart).toContain("Guided Setup Wizard");
    expect(enQuickStart).toContain(TEMPLATE_GENERATE_URL);
    expect(enQuickStart).toContain(CF_R2_DASH_URL);
    expect(enQuickStart).toContain(`data-rin-wizard-manual-notice="true"`);
    expect(enQuickStart).toContain("Zone · Cache Rules · Edit");
    expect(enQuickStart).toContain("Zone · Transform Rules · Edit");
    expect(enQuickStart).toContain("No manual R2 bucket or Worker binding needed");
    expect(enQuickStart).toContain("SITE_BUCKET");
    expect(enQuickStart).toContain("never into this docs site");
    expect(enQuickStart).toContain("Cloudflare Workers &amp; Pages Dashboard");
    expect(enQuickStart).toContain("https://&lt;worker&gt;.&lt;subdomain&gt;.workers.dev");
    expect(enQuickStart).not.toContain("my-rin-blog.workers.dev");
    expect(enQuickStart).not.toContain("%22cache_rules%22");
    expect(enQuickStart).not.toContain("%22transform_rules%22");

    expect(zhDeploy).not.toContain(`data-rin-deploy-wizard="true"`);
    expect(enDeploy).not.toContain(`data-rin-deploy-wizard="true"`);
    expect(legacyQuickStart).not.toContain(`data-rin-deploy-wizard="true"`);
  });
});
