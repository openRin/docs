import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { RepoSourceEntry } from "./sync-docs.ts";

export interface OfficialPluginLocaleMeta {
  name?: string;
  description?: string;
}

export interface OfficialPluginCatalogEntry {
  id: string;
  kind: "plugin" | "theme";
  repo: string;
  ref: string;
  spec: string;
  name: string;
  description: string;
  version: string;
  author: string;
  i18n?: Record<string, OfficialPluginLocaleMeta>;
  docsPath: string;
  repoUrl: string;
}

export interface OfficialPluginCatalogManifest {
  schemaVersion: 1;
  generatedAt: string;
  docsBaseUrl: string;
  plugins: OfficialPluginCatalogEntry[];
}

const PLUGIN_ID_RE = /^[a-z0-9][a-z0-9-]{1,48}$/;
const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function normalizePrefix(prefix: string): string {
  return prefix.replace(/^\/+|\/+$/g, "");
}

export function isEcosystemSource(source: RepoSourceEntry): boolean {
  const prefix = normalizePrefix(source.targetPrefix);
  return prefix.startsWith("ecosystem/");
}

function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function sanitizeI18nMap(raw: unknown): Record<string, OfficialPluginLocaleMeta> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: Record<string, OfficialPluginLocaleMeta> = {};
  let count = 0;

  for (const [locale, value] of Object.entries(raw as Record<string, unknown>)) {
    const cleanLocale = locale.trim();
    if (!cleanLocale || UNSAFE_KEYS.has(cleanLocale)) continue;
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;

    const record = value as Record<string, unknown>;
    const name = asNonEmptyString(record.name);
    const description = asNonEmptyString(record.description);
    if (!name && !description) continue;

    const meta: OfficialPluginLocaleMeta = {};
    if (name) meta.name = name;
    if (description) meta.description = description;
    out[cleanLocale] = meta;
    count++;
  }

  return count > 0 ? out : undefined;
}

export function extractOfficialPluginCatalogEntry(
  source: RepoSourceEntry,
  repoDir: string,
): OfficialPluginCatalogEntry {
  const manifestPath = join(repoDir, "rin.plugin.json");
  if (!existsSync(manifestPath)) {
    throw new Error(`Missing rin.plugin.json for ecosystem repo ${source.repo} (${manifestPath})`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (err) {
    throw new Error(
      `Invalid JSON in rin.plugin.json for ${source.repo}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`Invalid rin.plugin.json object for ${source.repo}`);
  }

  const manifest = parsed as Record<string, unknown>;
  const id = asNonEmptyString(manifest.id);
  if (!id || !PLUGIN_ID_RE.test(id)) {
    throw new Error(`Invalid plugin id "${String(manifest.id)}" in ${source.repo}/rin.plugin.json`);
  }

  const kind = manifest.kind;
  if (kind !== "plugin" && kind !== "theme") {
    throw new Error(
      `Invalid plugin kind "${String(kind)}" in ${source.repo}/rin.plugin.json (expected "plugin" or "theme")`,
    );
  }

  const name = asNonEmptyString(manifest.name);
  if (!name) {
    throw new Error(`Missing plugin name in ${source.repo}/rin.plugin.json`);
  }

  const description = typeof manifest.description === "string" ? manifest.description.trim() : "";
  const version = asNonEmptyString(manifest.version) ?? "0.1.0";
  const author = asNonEmptyString(manifest.author) ?? "openRin";
  const i18n = sanitizeI18nMap(manifest.i18n);

  const prefix = normalizePrefix(source.targetPrefix);
  if (!prefix) {
    throw new Error(`Missing targetPrefix for ecosystem repo ${source.repo}`);
  }

  const ref = (source.editBranch ?? source.ref ?? "main").trim() || "main";
  const repo = source.repo.trim();

  const entry: OfficialPluginCatalogEntry = {
    id,
    kind,
    repo,
    ref,
    spec: `${repo}#${ref}`,
    name,
    description,
    version,
    author,
    docsPath: `/${prefix}`,
    repoUrl: `https://github.com/${repo}`,
  };
  if (i18n) {
    entry.i18n = i18n;
  }
  return entry;
}

export function buildOfficialPluginCatalog(
  entries: readonly OfficialPluginCatalogEntry[],
  options?: { docsBaseUrl?: string; generatedAt?: string },
): OfficialPluginCatalogManifest {
  const seen = new Set<string>();
  const plugins: OfficialPluginCatalogEntry[] = [];

  for (const entry of entries) {
    if (seen.has(entry.id)) {
      throw new Error(`Duplicate official plugin catalog id: "${entry.id}" (${entry.repo})`);
    }
    seen.add(entry.id);
    plugins.push(entry);
  }

  const docsBaseUrl = (options?.docsBaseUrl || "https://docs.openrin.org").replace(/\/+$/, "");
  const generatedAt = options?.generatedAt ?? new Date().toISOString();

  return {
    schemaVersion: 1,
    generatedAt,
    docsBaseUrl,
    plugins,
  };
}
