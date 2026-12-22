import type { DocsLocaleConfig, DocsSiteConfig, DocsVariablesConfig } from "./types.ts";

interface VarPattern {
  readonly token: string;
  readonly key: string;
  readonly isHost: boolean;
}
const RAW_TAGS = new Set(["script", "style", "textarea", "title"]);
const HTML_SPLIT_RE = /(<!--[\s\S]*?-->|<[^>]+>)/g;
const WORD_RE = /[A-Za-z0-9_-]/;
const ALNUM_RE = /[A-Za-z0-9]/;
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const escHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const decHtml = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

export function resolveDocsVariablesConfig(
  config: DocsSiteConfig,
  locale: DocsLocaleConfig,
): DocsVariablesConfig | undefined {
  let resolved = locale.variables;
  if (!resolved && config.variables) {
    if ("fields" in config.variables) {
      resolved = config.variables as DocsVariablesConfig;
    } else {
      const map = config.variables as Record<string, DocsVariablesConfig>;
      resolved = map[locale.id] ?? map[locale.id.split("-")[0] ?? locale.id];
    }
  }
  return resolved && resolved.fields.length > 0 ? resolved : undefined;
}

function buildPatterns(config: DocsVariablesConfig): VarPattern[] {
  const seen = new Map<string, VarPattern>();
  for (const field of config.fields) {
    for (const raw of [field.defaultValue, ...(field.aliases ?? [])]) {
      const token = raw.trim();
      if (!token) continue;
      const isHost = field.normalize === "host" || (!/[<>]/.test(token) && token.includes("."));
      for (const variant of /[<>&]/.test(token) ? [token, escHtml(token)] : [token]) {
        if (!seen.has(variant)) seen.set(variant, { token: variant, key: field.key, isHost });
      }
    }
  }
  return [...seen.values()].sort((a, b) => b.token.length - a.token.length);
}

function hasValidBoundary(text: string, idx: number, pat: VarPattern): boolean {
  const first = pat.token[0] ?? "";
  const last = pat.token[pat.token.length - 1] ?? "";
  if (ALNUM_RE.test(first) && idx > 0 && WORD_RE.test(text[idx - 1] ?? "")) return false;
  if (ALNUM_RE.test(last)) {
    const end = idx + pat.token.length;
    const after = text[end] ?? "";
    if (WORD_RE.test(after)) return false;
    if (pat.isHost && after === "." && ALNUM_RE.test(text[end + 1] ?? "")) return false;
  }
  return true;
}

function annotateAnchor(tag: string, byToken: Map<string, VarPattern>, re: RegExp): string {
  if (/\bdata-rin-var-href\s*=/i.test(tag)) return tag;
  const m = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const href = m?.[1] ?? m?.[2];
  if (!href) return tag;
  const decoded = decHtml(href);
  const candidates = [href, decoded];
  try {
    const uri = decodeURIComponent(decoded);
    if (uri !== decoded) candidates.push(uri);
  } catch {
    // Malformed percent-encoding in raw href; fall back to HTML-decoded candidate only.
  }
  for (const text of candidates) {
    re.lastIndex = 0;
    for (let hit = re.exec(text); hit; hit = re.exec(text)) {
      const pat = byToken.get(hit[0]);
      if (pat && hasValidBoundary(text, hit.index, pat)) {
        const attr = ` data-rin-var-href="${escHtml(decoded)}"`;
        return tag.endsWith("/>") ? `${tag.slice(0, -2)}${attr}/>` : `${tag.slice(0, -1)}${attr}>`;
      }
    }
  }
  return tag;
}

export function transformDocsVariablesHtml(html: string, config?: DocsVariablesConfig): string {
  if (!html || !config || config.fields.length === 0) return html;
  const patterns = buildPatterns(config);
  if (patterns.length === 0) return html;

  const byToken = new Map(patterns.map((p) => [p.token, p]));
  const tokenRe = new RegExp(patterns.map((p) => escRe(p.token)).join("|"), "g");
  const parts = html.split(HTML_SPLIT_RE);

  let rawTag: string | null = null;
  let mermaidDepth = 0;
  let varDepth = 0;

  for (let i = 0; i < parts.length; i++) {
    const seg = parts[i];
    if (!seg) continue;

    if (seg.startsWith("<")) {
      if (seg.startsWith("<!--")) continue;
      const tm = seg.match(/^<\s*(\/?)\s*([a-zA-Z0-9-]+)/);
      if (!tm) continue;
      const closing = tm[1] === "/";
      const tag = (tm[2] ?? "").toLowerCase();
      const selfClosing = seg.endsWith("/>");
      if (rawTag) {
        if (closing && tag === rawTag) rawTag = null;
        continue;
      }
      if (!closing && !selfClosing && RAW_TAGS.has(tag)) {
        rawTag = tag;
      } else if (tag === "pre") {
        if (!closing && !selfClosing && /\bdata-language\s*=\s*["']mermaid["']/i.test(seg)) mermaidDepth++;
        else if (closing && mermaidDepth > 0) mermaidDepth--;
      } else if (tag === "span") {
        if (!closing && !selfClosing && (varDepth > 0 || /\bdata-rin-var\s*=/i.test(seg))) varDepth++;
        else if (closing && varDepth > 0) varDepth--;
      } else if (!closing && tag === "a" && mermaidDepth === 0 && varDepth === 0) {
        parts[i] = annotateAnchor(seg, byToken, tokenRe);
      }
      continue;
    }

    if (rawTag || mermaidDepth > 0 || varDepth > 0) continue;
    tokenRe.lastIndex = 0;
    parts[i] = seg.replace(tokenRe, (matched, offset: number) => {
      const pat = byToken.get(matched);
      if (!pat || !hasValidBoundary(seg, offset, pat)) return matched;
      return `<span class="rin-doc-var" data-rin-var="${pat.key}" data-default="${escHtml(decHtml(matched))}">${matched}</span>`;
    });
  }

  return parts.join("");
}
