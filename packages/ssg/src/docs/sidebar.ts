import { routeToHref } from "../core/paths.ts";
import type { MarkdownDocument } from "../types.ts";
export { resolveActiveNavIndex } from "./nav.ts";
import type {
  DocsLocaleConfig,
  DocsRepoSourceConfig,
  DocsSidebarGroup,
  LoadedLocaleBundle,
  ResolvedDocSourceRepo,
  ResolvedSidebarGroup,
  ResolvedSidebarItem,
} from "./types.ts";

export function sortDocs(docs: MarkdownDocument[]): MarkdownDocument[] {
  return [...docs].sort((a, b) => {
    const ao = a.order ?? Number.MAX_SAFE_INTEGER;
    const bo = b.order ?? Number.MAX_SAFE_INTEGER;
    if (ao !== bo) return ao - bo;
    return a.slug.localeCompare(b.slug);
  });
}

export function normalizeSectionPrefix(prefix: string): string {
  return prefix.replace(/^\/+|\/+$/g, "");
}

export function matchesPrefix(slug: string, rawPrefix: string): boolean {
  const prefix = normalizeSectionPrefix(rawPrefix);
  if (!prefix) return true;
  return slug === prefix || slug.startsWith(`${prefix}/`);
}

function resolveGroups(
  bySlug: Map<string, MarkdownDocument>,
  rawGroups: readonly DocsSidebarGroup[],
  base: string,
  usedSlugs: Set<string>,
): ResolvedSidebarGroup[] {
  const groups: ResolvedSidebarGroup[] = [];
  for (const group of rawGroups) {
    const items: ResolvedSidebarItem[] = [];
    for (const item of group.items) {
      const doc = bySlug.get(item.slug);
      if (!doc) continue;
      usedSlugs.add(doc.slug);
      items.push({
        text: item.text || doc.title,
        slug: doc.slug,
        href: routeToHref(base, doc.routePath, true),
        routePath: doc.routePath,
      });
    }
    if (items.length > 0) {
      groups.push({ text: group.text, items });
    }
  }
  return groups;
}

export function buildSidebarStructure(
  docs: MarkdownDocument[],
  locale: DocsLocaleConfig,
  base: string,
): {
  sidebar: ResolvedSidebarGroup[];
  sidebarSections?: Record<string, ResolvedSidebarGroup[]>;
} {
  const bySlug = new Map(docs.map((d) => [d.slug, d]));
  const usedSlugs = new Set<string>();

  if (locale.sidebar && !Array.isArray(locale.sidebar)) {
    const sections: Record<string, ResolvedSidebarGroup[]> = {};
    for (const [rawKey, rawGroups] of Object.entries(locale.sidebar)) {
      const key = normalizeSectionPrefix(rawKey);
      sections[key] = resolveGroups(bySlug, rawGroups, base, usedSlugs);
    }

    const remaining = sortDocs(docs.filter((d) => !usedSlugs.has(d.slug) && d.slug !== ""));
    for (const doc of remaining) {
      const bestKey =
        Object.keys(sections)
          .filter((k) => matchesPrefix(doc.slug, k))
          .sort((a, b) => b.length - a.length)[0] ?? "";
      const target = sections[bestKey] ?? (sections[bestKey] = []);
      let autoGroup = target.find(
        (g) => g.text === (locale.id === "zh" ? "更多文档" : "More Docs"),
      );
      if (!autoGroup) {
        autoGroup = { text: locale.id === "zh" ? "更多文档" : "More Docs", items: [] };
        target.push(autoGroup);
      }
      autoGroup.items.push({
        text: doc.title,
        slug: doc.slug,
        href: routeToHref(base, doc.routePath, true),
        routePath: doc.routePath,
      });
    }

    const defaultSidebar = sections[""] ?? Object.values(sections)[0] ?? [];
    return { sidebar: defaultSidebar, sidebarSections: sections };
  }

  const groups = resolveGroups(bySlug, locale.sidebar ?? [], base, usedSlugs);
  const remaining = sortDocs(docs.filter((d) => !usedSlugs.has(d.slug) && d.slug !== ""));
  if (remaining.length > 0) {
    groups.push({
      text: locale.id === "zh" ? "文档" : "Docs",
      items: remaining.map((doc) => ({
        text: doc.title,
        slug: doc.slug,
        href: routeToHref(base, doc.routePath, true),
        routePath: doc.routePath,
      })),
    });
  }
  return { sidebar: groups };
}

export function resolveSidebarForSlug(
  bundle: Pick<LoadedLocaleBundle, "sidebar" | "sidebarSections">,
  slug: string,
): ResolvedSidebarGroup[] {
  if (!bundle.sidebarSections) return bundle.sidebar;
  const keys = Object.keys(bundle.sidebarSections).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (matchesPrefix(slug, key)) {
      const groups = bundle.sidebarSections[key];
      if (groups && groups.length > 0) return groups;
    }
  }
  return bundle.sidebar;
}

export function resolveSourceRepo(
  doc: MarkdownDocument,
  localeDir: string,
  repoSources?: readonly DocsRepoSourceConfig[],
): ResolvedDocSourceRepo | undefined {
  if (!repoSources || repoSources.length === 0) return undefined;
  const matched = [...repoSources]
    .filter((s) => matchesPrefix(doc.slug, s.prefix))
    .sort(
      (a, b) =>
        normalizeSectionPrefix(b.prefix).length - normalizeSectionPrefix(a.prefix).length,
    )[0];
  if (!matched) return undefined;

  const prefix = normalizeSectionPrefix(matched.prefix);
  const relPath = prefix
    ? doc.relativePath.replace(new RegExp(`^${prefix}/?`), "")
    : doc.relativePath;
  const docsBase = (matched.docsPath ?? "docs").replace(/^\/+|\/+$/g, "");
  const fileInRepo = [docsBase, localeDir, relPath].filter(Boolean).join("/");
  return {
    repo: matched.repo,
    branch: matched.branch,
    label: matched.label ?? matched.repo,
    repoUrl: `https://github.com/${matched.repo}`,
    editUrl: `https://github.com/${matched.repo}/blob/${matched.branch}/${fileInRepo}`,
  };
}
