import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  buildOfficialPluginCatalog,
  extractOfficialPluginCatalogEntry,
  isEcosystemSource,
} from "../plugins-catalog.ts";
import type { RepoSourceEntry } from "../sync-docs.ts";

const tempDirs: string[] = [];

function createTempRepo(manifest?: unknown): string {
  const dir = mkdtempSync(join(tmpdir(), "openrin-catalog-test-"));
  tempDirs.push(dir);
  if (manifest !== undefined) {
    writeFileSync(join(dir, "rin.plugin.json"), JSON.stringify(manifest), "utf8");
  }
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe("plugins-catalog", () => {
  test("isEcosystemSource matches ecosystem/ target prefixes only", () => {
    const make = (targetPrefix: string): RepoSourceEntry => ({
      repo: "openRin/example",
      ref: "main",
      docsPath: "docs",
      targetPrefix,
    });
    expect(isEcosystemSource(make("ecosystem/plugin-reactions"))).toBe(true);
    expect(isEcosystemSource(make("/ecosystem/theme-shiue/"))).toBe(true);
    expect(isEcosystemSource(make(""))).toBe(false);
    expect(isEcosystemSource(make("sdk"))).toBe(false);
    expect(isEcosystemSource(make("stats"))).toBe(false);
    expect(isEcosystemSource(make("ecosystem-other"))).toBe(false);
  });

  test("extracts plugin entry and sanitizes i18n keys", () => {
    const repoDir = createTempRepo({
      manifestVersion: 2,
      id: "reactions",
      kind: "plugin",
      name: "Post Reactions",
      description: "Lightweight emoji post reactions",
      version: "1.0.0",
      author: "openRin",
      i18n: {
        en: { name: "Post Reactions", description: "Lightweight emoji post reactions" },
        "zh-CN": { name: "文章表情互动", description: "轻量级文章表情互动" },
        empty: { name: "   ", description: "" },
        constructor: { name: "evil" },
        prototype: { name: "evil" },
      },
    });
    // Explicitly attach own enumerable "__proto__" key via JSON.parse
    writeFileSync(
      join(repoDir, "rin.plugin.json"),
      `{
        "manifestVersion": 2,
        "id": "reactions",
        "kind": "plugin",
        "name": "Post Reactions",
        "description": "Lightweight emoji post reactions",
        "version": "1.0.0",
        "author": "openRin",
        "i18n": {
          "zh-CN": { "name": "文章表情互动", "description": "轻量级文章表情互动" },
          "__proto__": { "name": "polluted" },
          "constructor": { "name": "evil" },
          "empty": { "name": "   " }
        }
      }`,
      "utf8",
    );

    const entry = extractOfficialPluginCatalogEntry(
      {
        repo: "openRin/plugin-reactions",
        ref: "abcdef123456",
        editBranch: "main",
        docsPath: "docs",
        targetPrefix: "/ecosystem/plugin-reactions/",
      },
      repoDir,
    );

    expect(entry).toEqual({
      id: "reactions",
      kind: "plugin",
      repo: "openRin/plugin-reactions",
      ref: "main",
      spec: "openRin/plugin-reactions#main",
      name: "Post Reactions",
      description: "Lightweight emoji post reactions",
      version: "1.0.0",
      author: "openRin",
      i18n: {
        "zh-CN": { name: "文章表情互动", description: "轻量级文章表情互动" },
      },
      docsPath: "/ecosystem/plugin-reactions",
      repoUrl: "https://github.com/openRin/plugin-reactions",
    });
    expect(Object.hasOwn(entry.i18n ?? {}, "__proto__")).toBe(false);
    expect(Object.hasOwn(entry.i18n ?? {}, "constructor")).toBe(false);
  });

  test("extracts theme entry with default ref fallback", () => {
    const repoDir = createTempRepo({
      id: "shiue",
      kind: "theme",
      name: "Shiue",
      description: "Minimalist theme",
      version: "1.2.0",
      author: "Xeu / Rin",
    });

    const entry = extractOfficialPluginCatalogEntry(
      {
        repo: "openRin/theme-shiue",
        ref: "main",
        docsPath: "docs",
        targetPrefix: "ecosystem/theme-shiue",
      },
      repoDir,
    );

    expect(entry.kind).toBe("theme");
    expect(entry.ref).toBe("main");
    expect(entry.spec).toBe("openRin/theme-shiue#main");
    expect(entry.docsPath).toBe("/ecosystem/theme-shiue");
    expect(entry.i18n).toBeUndefined();
  });

  test("throws on missing rin.plugin.json", () => {
    const repoDir = createTempRepo();
    expect(() =>
      extractOfficialPluginCatalogEntry(
        {
          repo: "openRin/plugin-missing",
          ref: "main",
          docsPath: "docs",
          targetPrefix: "ecosystem/plugin-missing",
        },
        repoDir,
      ),
    ).toThrow(/Missing rin\.plugin\.json/);
  });

  test("throws on invalid kind or invalid id", () => {
    const badKindDir = createTempRepo({ id: "demo", kind: "widget", name: "Demo" });
    expect(() =>
      extractOfficialPluginCatalogEntry(
        {
          repo: "openRin/plugin-demo",
          ref: "main",
          docsPath: "docs",
          targetPrefix: "ecosystem/plugin-demo",
        },
        badKindDir,
      ),
    ).toThrow(/Invalid plugin kind/);

    const badIdDir = createTempRepo({ id: "BAD_ID", kind: "plugin", name: "Demo" });
    expect(() =>
      extractOfficialPluginCatalogEntry(
        {
          repo: "openRin/plugin-demo",
          ref: "main",
          docsPath: "docs",
          targetPrefix: "ecosystem/plugin-demo",
        },
        badIdDir,
      ),
    ).toThrow(/Invalid plugin id/);
  });

  test("buildOfficialPluginCatalog builds manifest and rejects duplicate ids", () => {
    const base = {
      id: "alpha",
      kind: "plugin" as const,
      repo: "openRin/plugin-alpha",
      ref: "main",
      spec: "openRin/plugin-alpha#main",
      name: "Alpha",
      description: "Alpha plugin",
      version: "1.0.0",
      author: "openRin",
      docsPath: "/ecosystem/plugin-alpha",
      repoUrl: "https://github.com/openRin/plugin-alpha",
    };

    const manifest = buildOfficialPluginCatalog([base], {
      docsBaseUrl: "https://docs.openrin.org/",
      generatedAt: "2026-12-23T00:00:00.000Z",
    });

    expect(manifest).toEqual({
      schemaVersion: 1,
      generatedAt: "2026-12-23T00:00:00.000Z",
      docsBaseUrl: "https://docs.openrin.org",
      plugins: [base],
    });

    expect(() => buildOfficialPluginCatalog([base, { ...base, repo: "openRin/dup" }])).toThrow(
      /Duplicate official plugin catalog id/,
    );
  });
});
