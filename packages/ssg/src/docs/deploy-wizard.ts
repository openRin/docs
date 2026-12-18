export type DeployWizardMode = "minimal" | "recommended";
export type CloudflarePermissionType = "edit" | "read" | "purge";

export interface CloudflarePermissionKey {
  readonly key: string;
  readonly type: CloudflarePermissionType;
}

export interface CloudflarePermissionMeta extends CloudflarePermissionKey {
  readonly zh: string;
  readonly en: string;
  readonly recommendedOnly?: boolean;
  readonly manualAdd?: boolean;
  readonly verifyOnForm?: boolean;
}

export const WIZARD_STORAGE_KEY = "openrin-deploy-wizard-v1";
export const DEFAULT_SITE_DOMAIN = "blog.example.com";
export const TEMPLATE_GENERATE_URL = "https://github.com/openRin/rin-template/generate";
export const CF_ACCOUNT_ID_URL = "https://dash.cloudflare.com/?to=/:account/workers-and-pages";
export const CF_WORKERS_DASH_URL = CF_ACCOUNT_ID_URL;
export const CF_R2_DASH_URL = "https://dash.cloudflare.com/?to=/:account/r2/overview";

export const MINIMAL_CF_PERMISSIONS: readonly CloudflarePermissionKey[] = [
  { key: "workers_scripts", type: "edit" },
  { key: "d1", type: "edit" },
  { key: "queues", type: "edit" },
  { key: "account_settings", type: "read" },
];

export const RECOMMENDED_CF_PERMISSIONS: readonly CloudflarePermissionKey[] = [
  { key: "workers_scripts", type: "edit" },
  { key: "d1", type: "edit" },
  { key: "queues", type: "edit" },
  { key: "account_settings", type: "read" },
  { key: "workers_r2", type: "edit" },
  { key: "zone", type: "read" },
  { key: "workers_routes", type: "edit" },
  { key: "dns", type: "edit" },
  { key: "cache", type: "purge" },
];

export const CF_PERMISSION_DETAILS: readonly CloudflarePermissionMeta[] = [
  { key: "workers_scripts", type: "edit", zh: "Workers 脚本 · 编辑", en: "Workers Scripts · Edit" },
  { key: "d1", type: "edit", zh: "D1 数据库 · 编辑", en: "D1 · Edit" },
  { key: "queues", type: "edit", zh: "Queues 队列 · 编辑", en: "Queues · Edit" },
  { key: "account_settings", type: "read", zh: "账户设置 · 读取", en: "Account Settings · Read" },
  {
    key: "workers_r2",
    type: "edit",
    zh: "Workers R2 存储 · 编辑",
    en: "Workers R2 Storage · Edit",
    recommendedOnly: true,
    verifyOnForm: true,
  },
  {
    key: "zone",
    type: "read",
    zh: "区域 Zone · 读取",
    en: "Zone · Read",
    recommendedOnly: true,
  },
  {
    key: "workers_routes",
    type: "edit",
    zh: "Workers 路由 · 编辑",
    en: "Workers Routes · Edit",
    recommendedOnly: true,
  },
  {
    key: "dns",
    type: "edit",
    zh: "区域 DNS · 编辑",
    en: "Zone DNS · Edit",
    recommendedOnly: true,
  },
  {
    key: "cache",
    type: "purge",
    zh: "缓存清除 Cache Purge · 清除",
    en: "Cache Purge · Purge",
    recommendedOnly: true,
  },
  {
    key: "cache_rules",
    type: "edit",
    zh: "区域 · 缓存规则 (Cache Rules) · 编辑",
    en: "Zone · Cache Rules · Edit",
    recommendedOnly: true,
    manualAdd: true,
  },
  {
    key: "transform_rules",
    type: "edit",
    zh: "区域 · 转换规则 (Transform Rules) · 编辑",
    en: "Zone · Transform Rules · Edit",
    recommendedOnly: true,
    manualAdd: true,
  },
];

export const CF_AUTO_PREFILLED_PERMISSION_DETAILS: readonly CloudflarePermissionMeta[] =
  CF_PERMISSION_DETAILS.filter((perm) => !perm.manualAdd);

export const CF_MANUAL_PERMISSION_DETAILS: readonly CloudflarePermissionMeta[] =
  CF_PERMISSION_DETAILS.filter((perm) => perm.manualAdd);

export function getCloudflarePermissions(
  mode: DeployWizardMode,
): readonly CloudflarePermissionKey[] {
  return mode === "minimal" ? MINIMAL_CF_PERMISSIONS : RECOMMENDED_CF_PERMISSIONS;
}

export function buildCloudflareTokenUrl(mode: DeployWizardMode): string {
  const perms = getCloudflarePermissions(mode);
  const name = mode === "minimal" ? "Rin Deploy (Minimal)" : "Rin Deploy (Recommended)";
  const encodedKeys = encodeURIComponent(JSON.stringify(perms));
  const encodedName = encodeURIComponent(name);
  return `https://dash.cloudflare.com/profile/api-tokens?permissionGroupKeys=${encodedKeys}&accountId=*&zoneId=all&name=${encodedName}`;
}

const GITHUB_OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
const GITHUB_REPO_RE = /^[A-Za-z0-9._-]{1,100}$/;

/**
 * Normalizes a GitHub repository input (`owner/repo`, `https://github.com/owner/repo.git`,
 * `git@github.com:owner/repo.git`, `owner/repo/`) into canonical `owner/repo`, or `null` if invalid.
 */
export function normalizeGithubRepo(raw: string): string | null {
  let s = String(raw || "").trim();
  if (!s) return null;

  if (/^git@github\.com:/i.test(s)) {
    s = s.replace(/^git@github\.com:/i, "");
  } else if (/^(?:https?:\/\/|ssh:\/\/git@)/i.test(s)) {
    if (!/^(?:https?:\/\/(?:www\.)?|ssh:\/\/git@)github\.com\//i.test(s)) {
      return null;
    }
    s = s.replace(/^(?:https?:\/\/(?:www\.)?|ssh:\/\/git@)github\.com\//i, "");
  } else if (/^(?:www\.)?github\.com\//i.test(s)) {
    s = s.replace(/^(?:www\.)?github\.com\//i, "");
  }

  s = s.replace(/[?#].*$/, "");
  s = s.replace(/^\/+|\/+$/g, "");
  s = s.replace(/\.git$/i, "");
  s = s.replace(/\/+$/g, "");

  const parts = s.split("/");
  if (parts.length !== 2) return null;
  const [owner, repo] = parts;
  if (!owner || !repo || repo === "." || repo === "..") return null;
  if (!GITHUB_OWNER_RE.test(owner) || !GITHUB_REPO_RE.test(repo)) return null;
  return `${owner}/${repo}`;
}

export function normalizeSiteDomain(raw: string): string {
  let s = String(raw || "").trim();
  if (!s) return "";
  s = s.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, "");
  s = s.replace(/[/?#].*$/, "");
  s = s.replace(/\/+$/, "");
  return s.trim();
}

export function buildGithubSecretsUrl(repo: string): string {
  return `https://github.com/${repo}/settings/secrets/actions`;
}

export function buildGithubVariablesUrl(repo: string): string {
  return `https://github.com/${repo}/settings/variables/actions`;
}

export function buildGithubWorkflowUrl(repo: string): string {
  return `https://github.com/${repo}/actions/workflows/deploy.yml`;
}

export function buildSetupUrl(mode: DeployWizardMode, siteDomain?: string): string | null {
  if (mode === "minimal") {
    return null;
  }
  const domain = normalizeSiteDomain(siteDomain ?? "") || DEFAULT_SITE_DOMAIN;
  return `https://${domain}/admin/setup`;
}

const ARTICLE_INTRO_RE = /^\s*(<h1\b[^>]*>[\s\S]*?<\/h1>(?:\s*<p\b[^>]*>[\s\S]*?<\/p>)?)/i;

export function splitArticleIntro(html: string): { introHtml: string; bodyHtml: string } {
  const match = ARTICLE_INTRO_RE.exec(html);
  if (!match) {
    return { introHtml: "", bodyHtml: html };
  }
  const introHtml = match[1] ?? "";
  const bodyHtml = html.slice(match[0].length);
  return { introHtml, bodyHtml };
}
