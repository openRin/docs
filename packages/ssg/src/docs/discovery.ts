import { join } from "node:path";
import { loadMarkdownDirectory } from "../core/content.ts";
import { normalizeRoutePath, routeToHref } from "../core/paths.ts";
import { buildSearchIndex } from "./search.ts";
import { buildSidebarStructure, resolveSidebarForSlug, resolveSourceRepo } from "./sidebar.ts";
import type {
  DocsLocaleConfig,
  DocsSiteConfig,
  DocsVersionConfig,
  LoadedLocaleBundle,
  ResolvedDocPage,
  SwitchOption,
} from "./types.ts";

export { resolveSidebarForSlug };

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
      const searchPages =
        version.landing && locale.landing
          ? pages.filter((page) => page.routePath !== homeRoute)
          : pages;
      const search = buildSearchIndex(searchPages, version.id, locale.id, base);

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

function resolveLocalizedField(
  value: string | Record<string, string> | undefined,
  localeId: string,
): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  const shortLocale = localeId.split("-")[0] ?? localeId;
  return value[localeId] ?? value[shortLocale] ?? Object.values(value)[0];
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
      badge: resolveLocalizedField(bundle.version.badge, current.locale.id),
      description: resolveLocalizedField(bundle.version.description, current.locale.id),
      isLegacy: bundle.version.isLegacy,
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
