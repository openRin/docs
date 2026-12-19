import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

export interface ScreenshotVariant {
  width: number;
  src: string;
}

export interface ScreenshotManifestEntry {
  width: number;
  height: number;
  defaultSrc: string;
  variants: ScreenshotVariant[];
}

export type ScreenshotManifest = Record<string, ScreenshotManifestEntry>;

const ROOT = resolve(import.meta.dir, "..");
const OUT_DIR = join(ROOT, "public", "screenshots");
const MANIFEST_PATH = join(OUT_DIR, "manifest.json");

const VARIANT_SPECS = [
  { width: 480, quality: 82 },
  { width: 960, quality: 83 },
  { width: 1440, quality: 84 },
] as const;

const FULL_QUALITY = 86;

const DEFAULT_SOURCES: Record<string, string> = {
  "classic-home":
    "/home/xeu/.gemini/antigravity/brain/aabe0407-8a8c-4426-a8f4-310c89544206/scratch/rin10-post/shots/01-frontend-classic.png",
  "article-reading":
    "/home/xeu/.gemini/antigravity/brain/aabe0407-8a8c-4426-a8f4-310c89544206/scratch/rin10-post/shots/02-article-reading.png",
  "theme-shiue":
    "/home/xeu/.gemini/antigravity/brain/aabe0407-8a8c-4426-a8f4-310c89544206/scratch/rin10-post/shots/03-theme-shiue.png",
  "admin-dashboard":
    "/home/xeu/.gemini/antigravity/brain/aabe0407-8a8c-4426-a8f4-310c89544206/scratch/rin10-post/shots/04-admin-dashboard.png",
  "admin-editor":
    "/home/xeu/.gemini/antigravity/brain/aabe0407-8a8c-4426-a8f4-310c89544206/scratch/rin10-post/shots/05-admin-editor.png",
  "admin-modules":
    "/home/xeu/.gemini/antigravity/brain/aabe0407-8a8c-4426-a8f4-310c89544206/scratch/rin10-post/shots/06-admin-modules.png",
  "admin-media":
    "/home/xeu/.gemini/antigravity/brain/aabe0407-8a8c-4426-a8f4-310c89544206/scratch/docs-shots/admin-media.png",
  "admin-appearance":
    "/home/xeu/.gemini/antigravity/brain/aabe0407-8a8c-4426-a8f4-310c89544206/scratch/docs-shots/admin-appearance.png",
};

function runMagick(args: string[]): string {
  const res = spawnSync("magick", args, { encoding: "utf8" });
  if (res.status !== 0) {
    throw new Error(`magick ${args.join(" ")} failed: ${res.stderr}`);
  }
  return res.stdout.trim();
}

function formatKiB(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KiB`;
}

function parseSourcesArg(): Record<string, string> {
  const args = process.argv.slice(2);
  if (args.length === 0) return DEFAULT_SOURCES;
  const map: Record<string, string> = {};
  for (const arg of args) {
    const eq = arg.indexOf("=");
    if (eq === -1) {
      throw new Error(`Expected name=/path/to/file.png, got: ${arg}`);
    }
    const name = arg.slice(0, eq).trim();
    const path = arg.slice(eq + 1).trim();
    if (!/^[a-z0-9-]+$/i.test(name)) {
      throw new Error(`Invalid screenshot name: ${name}`);
    }
    map[name] = resolve(path);
  }
  return map;
}

function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const existing: ScreenshotManifest = existsSync(MANIFEST_PATH)
    ? (JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) as ScreenshotManifest)
    : {};

  const sources = parseSourcesArg();
  const nextManifest: ScreenshotManifest = { ...existing };

  for (const [name, srcPath] of Object.entries(sources)) {
    if (!existsSync(srcPath)) {
      throw new Error(`Missing source screenshot for "${name}": ${srcPath}`);
    }

    const dims = runMagick(["identify", "-format", "%w %h", srcPath]);
    const [wStr, hStr] = dims.split(/\s+/);
    const width = Number(wStr);
    const height = Number(hStr);
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      throw new Error(`Could not determine dimensions for ${srcPath}: "${dims}"`);
    }

    const fullFile = `${name}.webp`;
    const fullPath = join(OUT_DIR, fullFile);
    runMagick([
      srcPath,
      "-strip",
      "-quality",
      String(FULL_QUALITY),
      "-define",
      "webp:method=6",
      fullPath,
    ]);

    const variants: ScreenshotVariant[] = [];
    const summaryParts: string[] = [];
    for (const spec of VARIANT_SPECS) {
      if (spec.width >= width) continue;
      const variantFile = `${name}-${spec.width}w.webp`;
      const variantPath = join(OUT_DIR, variantFile);
      runMagick([
        srcPath,
        "-strip",
        "-resize",
        `${spec.width}x`,
        "-quality",
        String(spec.quality),
        "-define",
        "webp:method=6",
        variantPath,
      ]);
      variants.push({ width: spec.width, src: `/screenshots/${variantFile}` });
      summaryParts.push(`${spec.width}w=${formatKiB(statSync(variantPath).size)}`);
    }

    const defaultVariant =
      variants.find((v) => v.width === 960) ??
      variants[variants.length - 1] ??
      { width, src: `/screenshots/${fullFile}` };

    nextManifest[`/screenshots/${fullFile}`] = {
      width,
      height,
      defaultSrc: defaultVariant.src,
      variants,
    };

    const fullSize = formatKiB(statSync(fullPath).size);
    const rawSize = formatKiB(statSync(srcPath).size);
    console.log(
      `[ok] ${name} (${width}x${height}): raw=${rawSize} full=${fullSize} ${summaryParts.join(" ")}`,
    );
  }

  const sorted: ScreenshotManifest = {};
  for (const key of Object.keys(nextManifest).sort()) {
    sorted[key] = nextManifest[key]!;
  }
  writeFileSync(MANIFEST_PATH, `${JSON.stringify(sorted, null, 2)}\n`, "utf8");
  console.log(`Updated manifest: ${MANIFEST_PATH} (${Object.keys(sorted).length} entries)`);
}

main();
