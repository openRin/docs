import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { normalizeBase, withBase } from "../core/paths.ts";

export interface DocsImageVariant {
  width: number;
  src: string;
}

export interface DocsImageManifestEntry {
  width: number;
  height: number;
  defaultSrc: string;
  variants: DocsImageVariant[];
}

export type DocsImageManifest = Record<string, DocsImageManifestEntry>;

const RAW_TAGS = new Set(["script", "style", "textarea", "title", "pre", "code"]);
const HTML_SPLIT_RE = /(<!--[\s\S]*?-->|<[^>]+>)/g;
const DEFAULT_SIZES = "(max-width: 768px) calc(100vw - 3rem), 750px";

function escAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getAttr(tag: string, name: string): string | undefined {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + "`" + `]+))`, "i");
  const m = tag.match(re);
  return m?.[1] ?? m?.[2] ?? m?.[3];
}

function hasAttr(tag: string, name: string): boolean {
  const re = new RegExp(`(?:^|\\s)${name}(?:\\s*=|\\s|/?>|$)`, "i");
  return re.test(tag);
}

function setAttr(tag: string, name: string, value: string): string {
  const escaped = `${name}="${escAttr(value)}"`;
  const replaceRe = new RegExp(
    `(\\s)${name}\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s"'=<>` + "`" + `]+)`,
    "i",
  );
  if (replaceRe.test(tag)) {
    return tag.replace(replaceRe, `$1${escaped}`);
  }
  const closeIdx = tag.endsWith("/>") ? tag.length - 2 : tag.length - 1;
  return `${tag.slice(0, closeIdx)} ${escaped}${tag.slice(closeIdx)}`;
}

function isBadgeImageSrc(src: string): boolean {
  return /shields\.io|deploy\.workers\.cloudflare\.com/i.test(src);
}

function normalizeManifestKey(rawSrc: string, base: string): string | null {
  if (!rawSrc || /^[a-z][a-z0-9+.-]*:/i.test(rawSrc) || rawSrc.startsWith("//")) {
    return null;
  }
  const withoutHashOrQuery = rawSrc.split(/[?#]/)[0] ?? "";
  if (!withoutHashOrQuery) return null;
  const normBase = normalizeBase(base);
  if (normBase !== "/" && withoutHashOrQuery.startsWith(normBase)) {
    return `/${withoutHashOrQuery.slice(normBase.length)}`;
  }
  return withoutHashOrQuery.startsWith("/") ? withoutHashOrQuery : `/${withoutHashOrQuery}`;
}

export function loadDocsImageManifest(publicDir?: string): DocsImageManifest {
  if (!publicDir) return {};
  const manifestPath = join(publicDir, "screenshots", "manifest.json");
  if (!existsSync(manifestPath)) return {};
  try {
    const parsed = JSON.parse(readFileSync(manifestPath, "utf8")) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as DocsImageManifest;
  } catch {
    return {};
  }
}

function rewriteImgTag(tag: string, manifest: DocsImageManifest, base: string): string {
  const rawSrc = getAttr(tag, "src");
  if (!rawSrc || isBadgeImageSrc(rawSrc)) return tag;

  let next = tag;
  const key = normalizeManifestKey(rawSrc, base);
  const entry = key ? manifest[key] : undefined;

  if (key && entry) {
    const originalHref = withBase(base, key);
    const defaultHref = withBase(base, entry.defaultSrc);
    const srcset = entry.variants
      .map((v) => `${withBase(base, v.src)} ${v.width}w`)
      .join(", ");

    next = setAttr(next, "src", defaultHref);
    if (srcset) {
      next = setAttr(next, "srcset", srcset);
      if (!hasAttr(next, "sizes")) {
        next = setAttr(next, "sizes", DEFAULT_SIZES);
      }
    }
    if (!hasAttr(next, "width") && entry.width > 0) {
      next = setAttr(next, "width", String(entry.width));
    }
    if (!hasAttr(next, "height") && entry.height > 0) {
      next = setAttr(next, "height", String(entry.height));
    }
    next = setAttr(next, "data-rin-original-src", originalHref);
    next = setAttr(next, "data-rin-lightbox-target", "true");
  }

  if (!hasAttr(next, "loading")) {
    next = setAttr(next, "loading", "lazy");
  }
  if (!hasAttr(next, "decoding")) {
    next = setAttr(next, "decoding", "async");
  }
  return next;
}

export function transformDocsImagesHtml(
  html: string,
  manifest: DocsImageManifest = {},
  base = "/",
): string {
  if (!html || !/<img\b/i.test(html)) return html;

  const parts = html.split(HTML_SPLIT_RE);
  const stack: string[] = [];

  for (let i = 0; i < parts.length; i++) {
    const seg = parts[i];
    if (!seg || !seg.startsWith("<") || seg.startsWith("<!--")) continue;

    const tm = seg.match(/^<\s*(\/?)\s*([a-zA-Z0-9-]+)/);
    if (!tm) continue;
    const closing = tm[1] === "/";
    const tag = (tm[2] ?? "").toLowerCase();
    const selfClosing = seg.endsWith("/>");

    if (RAW_TAGS.has(tag) && !selfClosing) {
      if (closing) {
        const idx = stack.lastIndexOf(tag);
        if (idx !== -1) stack.splice(idx, 1);
      } else {
        stack.push(tag);
      }
      continue;
    }

    if (stack.length === 0 && !closing && tag === "img") {
      parts[i] = rewriteImgTag(seg, manifest, base);
    }
  }

  return parts.join("");
}
