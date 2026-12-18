import { join } from "node:path";
import { loadMarkdownDirectory } from "../core/content.ts";
import { normalizeRoutePath, routeToHref } from "../core/paths.ts";
import type { MarkdownDocument } from "../types.ts";
import { buildSearchIndex } from "./search.ts";
import type {
  DocsLocaleConfig,
  DocsRepoSourceConfig,
  DocsSidebarGroup,
  DocsSiteConfig,
  DocsVersionConfig,
  LoadedLocaleBundle,
  ResolvedDocPage,
  ResolvedDocSourceRepo,
  ResolvedSidebarGroup,
  ResolvedSidebarItem,
  SwitchOption,
} from "./types.ts";

export function computeRoutePrefix(
  version: DocsVersionConfig,
  locale: DocsLocaleConfig,
  defaultVersion: string,
  defaultLocale: string,
): string {
  const parts: string[] = [];
  if (version.id !== defaultVersion) parts.push(version.id);
  if (locale.id !== defaultLocale) parts.push(locale.id);
  return parts.length === 0 ? "/" : `/${parts.join("/")}`;
}

function sortDocs(docs: MarkdownDocument[]): MarkdownDocument[] {
  return [...docs].sort((a, b) => {
    const ao = a.order ?? Number.MAX_SAFE_INTEGER;
    const bo = b.order ?? Number.MAX_SAFE_INTEGER;
    if (ao !== bo) return ao - bo;
    return a.slug.localeCompare(b.slug);
  });
}

function normalizeSectionPrefix(prefix: string): string {
  return prefix.replace(/^\/+|\/+$/g, "");
}

function matchesPrefix(slug: string, rawPrefix: string): boolean {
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

function buildSidebarStructure(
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
      let autoGroup = target.find((g) => g.text === (locale.id === "zh" ? "更多文档" : "More Docs"));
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

function resolveSourceRepo(
  doc: MarkdownDocument,
  localeDir: string,
  repoSources?: readonly DocsRepoSourceConfig[],
): ResolvedDocSourceRepo | undefined {
  if (!repoSources || repoSources.length === 0) return undefined;
  const matched = [...repoSources]
    .filter((s) => matchesPrefix(doc.slug, s.prefix))
    .sort((a, b) => normalizeSectionPrefix(b.prefix).length - normalizeSectionPrefix(a.prefix).length)[0];
  if (!matched) return undefined;

  const prefix = normalizeSectionPrefix(matched.prefix);
  const relPath = prefix
    ? doc.relativePath.replace(new RegExp(`^${prefix}/?`), "")
    : doc.relativePath;
  const docsBase = (matched.docsPath ?? "docs").replace(/^\/+|\/+$/g, "");
  const fileInRepo = [docsBase, localeDir, relPath].filter(Boolean).join("/");
  return {
    repo: matched.repo,
    label: matched.label ?? matched.repo,
    repoUrl: `https://github.com/${matched.repo}`,
    editUrl: `https://github.com/${matched.repo}/blob/${matched.branch}/${fileInRepo}`,
  };
}

export async function loadAllLocaleBundles(
  config: DocsSiteConfig,
  base: string,
): Promise<LoadedLocaleBundle[]> {
  const bundles: LoadedLocaleBundle[] = [];

  for (const version of config.versions) {
    for (const locale of version.locales) {
      const routePrefix = computeRoutePrefix(
        version,
        locale,
        config.defaultVersion,
        config.defaultLocale,
      );
      const contentDir = join(version.rootDir, locale.dir);
      const docs = await loadMarkdownDirectory(contentDir, {
        routePrefix,
        base,
        cleanUrls: true,
        markdown: config.markdown,
      });

      const { sidebar, sidebarSections } = buildSidebarStructure(docs, locale, base);
      const sectionFlatOrders = new Map<string, ResolvedSidebarItem[]>();
      if (sidebarSections) {
        for (const [key, groups] of Object.entries(sidebarSections)) {
          sectionFlatOrders.set(key, groups.flatMap((g) => g.items));
        }
      } else {
        sectionFlatOrders.set("", sidebar.flatMap((g) => g.items));
      }

      const pages: ResolvedDocPage[] = docs.map((doc) => {
        const activeSidebar = resolveSidebarForSlug({ sidebar, sidebarSections }, doc.slug);
        const flatOrder = activeSidebar.flatMap((g) => g.items);
        const idx = flatOrder.findIndex((item) => item.slug === doc.slug);
        const prev = idx > 0 ? flatOrder[idx - 1] : undefined;
        const next = idx >= 0 && idx < flatOrder.length - 1 ? flatOrder[idx + 1] : undefined;
        return {
          version: version.id,
          locale: locale.id,
          slug: doc.slug,
          routePath: doc.routePath,
          href: routeToHref(base, doc.routePath, true),
          doc,
          prev,
          next,
          sourceRepo: resolveSourceRepo(doc, locale.dir, version.repoSources),
        };
      });

      const homeRoute = normalizeRoutePath(routePrefix);
      const search = buildSearchIndex(pages, version.id, locale.id, base);

      bundles.push({
        version,
        locale,
        routePrefix,
        homeRoute,
        homeHref: routeToHref(base, homeRoute, true),
        pages,
        sidebar,
        sidebarSections,
        searchAssetPath: search.path,
        searchAssetHref: search.href,
        searchJson: search.json,
      });
    }
  }

  return bundles;
}

export function resolveVersionOptions(
  bundles: LoadedLocaleBundle[],
  current: LoadedLocaleBundle,
  currentSlug: string,
  base: string,
): SwitchOption[] {
  const seen = new Set<string>();
  const options: SwitchOption[] = [];

  for (const bundle of bundles) {
    if (seen.has(bundle.version.id)) continue;
    const sameLocaleBundle =
      bundles.find(
        (b) => b.version.id === bundle.version.id && b.locale.id === current.locale.id,
      ) ?? bundle;

    seen.add(bundle.version.id);
    const matchingPage = sameLocaleBundle.pages.find((p) => p.slug === currentSlug);
    const fallbackPage = sameLocaleBundle.sidebar[0]?.items[0];
    const targetHref = matchingPage
      ? matchingPage.href
      : sameLocaleBundle.version.landing
        ? sameLocaleBundle.homeHref
        : (fallbackPage?.href ?? routeToHref(base, sameLocaleBundle.homeRoute, true));

    options.push({
      id: bundle.version.id,
      label: bundle.version.label,
      href: targetHref,
      active: bundle.version.id === current.version.id,
    });
  }

  return options;
}

export function resolveLocaleOptions(
  bundles: LoadedLocaleBundle[],
  current: LoadedLocaleBundle,
  currentSlug: string,
): SwitchOption[] {
  const sameVersionBundles = bundles.filter((b) => b.version.id === current.version.id);
  return sameVersionBundles.map((bundle) => {
    const matchingPage = bundle.pages.find((p) => p.slug === currentSlug);
    const fallbackPage = bundle.sidebar[0]?.items[0];
    const targetHref = matchingPage
      ? matchingPage.href
      : bundle.version.landing
        ? bundle.homeHref
        : (fallbackPage?.href ?? bundle.homeHref);
    return {
      id: bundle.locale.id,
      label: bundle.locale.label,
      href: targetHref,
      active: bundle.locale.id === current.locale.id,
    };
  });
}
