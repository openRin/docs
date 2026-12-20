import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

interface HygieneRule {
  id: string;
  description: string;
  pattern: RegExp;
}

interface Violation {
  file: string;
  line: number;
  ruleId: string;
  match: string;
}

const ROOT = resolve(import.meta.dir, "..");
const V1_DOCS_DIR = join(ROOT, ".generated-docs", "v1");
const SCREENSHOTS_DIR = join(ROOT, "public", "screenshots");
const SCREENSHOT_MANIFEST_PATH = join(SCREENSHOTS_DIR, "manifest.json");

const PLUGIN_DOC_PATTERNS: RegExp[] = [
  /^(?:zh_CN|en_US)\/ecosystem\/[^/]+\/index\.md$/,
  /^(?:zh_CN|en_US)\/catalog\/(?!index\.md$)[^/]+\.md$/,
  /^(?:zh_CN|en_US)\/sdk\/plugins\/(?!index\.md$)[^/]+\.md$/,
];

const SCREENSHOT_REF_RE = /!\[[^\]]*\]\((\/screenshots\/[a-z0-9-]+\.webp)\)/gi;

const RULES: HygieneRule[] = [
  {
    id: "internal-dev-version",
    description: "Internal prerelease/dev version leak (1.0.1-alpha* or 1.0.1-dev.*)",
    pattern: /\b1\.0\.1-(?:alpha\d*|dev\.[0-9a-zA-Z.]+)/g,
  },
  {
    id: "legacy-private-repo",
    description: "Legacy private repo reference ('peace')",
    pattern: /\bpeace\b/gi,
  },
];

function collectMarkdownFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectMarkdownFiles(full, out);
    } else if (/\.(md|mdx)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function scanFile(filePath: string): Violation[] {
  const relPath = relative(ROOT, filePath);
  const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
  const violations: Violation[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    for (const rule of RULES) {
      rule.pattern.lastIndex = 0;
      let match = rule.pattern.exec(line);
      while (match !== null) {
        violations.push({
          file: relPath,
          line: i + 1,
          ruleId: rule.id,
          match: match[0],
        });
        match = rule.pattern.exec(line);
      }
    }
  }

  return violations;
}

function loadScreenshotManifestKeys(): Set<string> {
  if (!existsSync(SCREENSHOT_MANIFEST_PATH)) return new Set();
  try {
    const parsed = JSON.parse(readFileSync(SCREENSHOT_MANIFEST_PATH, "utf8")) as Record<
      string,
      unknown
    >;
    return new Set(Object.keys(parsed));
  } catch {
    return new Set();
  }
}

function checkPluginScreenshots(files: string[]): Violation[] {
  const violations: Violation[] = [];
  const manifestKeys = loadScreenshotManifestKeys();

  for (const filePath of files) {
    const relFromV1 = relative(V1_DOCS_DIR, filePath).replaceAll("\\", "/");
    const relPath = relative(ROOT, filePath);
    const content = readFileSync(filePath, "utf8");
    const refs: string[] = [];

    SCREENSHOT_REF_RE.lastIndex = 0;
    let match = SCREENSHOT_REF_RE.exec(content);
    while (match !== null) {
      if (match[1]) refs.push(match[1]);
      match = SCREENSHOT_REF_RE.exec(content);
    }

    const isPluginDoc = PLUGIN_DOC_PATTERNS.some((re) => re.test(relFromV1));
    if (isPluginDoc && refs.length === 0) {
      violations.push({
        file: relPath,
        line: 1,
        ruleId: "missing-plugin-screenshot",
        match: "Plugin doc must include at least one /screenshots/<name>.webp image",
      });
    }

    for (const ref of new Set(refs)) {
      const diskPath = join(ROOT, "public", ref.replace(/^\/+/, ""));
      if (!existsSync(diskPath)) {
        violations.push({
          file: relPath,
          line: 1,
          ruleId: "missing-screenshot-file",
          match: ref,
        });
      }
      if (!manifestKeys.has(ref)) {
        violations.push({
          file: relPath,
          line: 1,
          ruleId: "unregistered-screenshot",
          match: `${ref} is missing from public/screenshots/manifest.json`,
        });
      }
    }
  }

  return violations;
}

function main(): void {
  if (!existsSync(V1_DOCS_DIR)) {
    console.error(
      `Docs hygiene check failed: ${relative(ROOT, V1_DOCS_DIR)} does not exist. Run "bun run sync" first.`,
    );
    process.exit(1);
  }

  const files = collectMarkdownFiles(V1_DOCS_DIR).sort();
  if (files.length === 0) {
    console.error(`Docs hygiene check failed: no markdown files found in ${relative(ROOT, V1_DOCS_DIR)}.`);
    process.exit(1);
  }

  const violations = [
    ...files.flatMap((file) => scanFile(file)),
    ...checkPluginScreenshots(files),
  ];
  if (violations.length > 0) {
    console.error(`Docs hygiene check failed with ${violations.length} violation(s):`);
    for (const v of violations) {
      console.error(`  - ${v.file}:${v.line} [${v.ruleId}] matched "${v.match}"`);
    }
    process.exit(1);
  }

  console.log(
    `Docs hygiene check passed: scanned ${files.length} markdown file(s) in .generated-docs/v1/ (0 violations).`,
  );
}

main();
