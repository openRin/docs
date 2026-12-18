import { normalizeRoutePath } from "../core/paths.ts";
import { matchesPrefix, normalizeSectionPrefix } from "./sidebar.ts";
import type { DocsNavItem } from "./types.ts";

function deriveFallbackSlugs(currentRoute: string): string[] {
  const normalized = normalizeSectionPrefix(currentRoute);
  if (!normalized) return [];

  const candidates = [normalized];
  const segments = normalized.split("/");

  // Strip optional leading version segment (e.g. "v0/guide/deploy" -> "guide/deploy")
  let start = 0;
  if (segments[start] && /^v\d+(?:\.\d+)*$/i.test(segments[start]!)) {
    start += 1;
  }
  // Strip optional leading 2-letter locale segment (e.g. "en/sdk/overview" -> "sdk/overview")
  if (segments[start] && /^[a-z]{2}(?:-[a-z]{2})?$/i.test(segments[start]!)) {
    const rest = segments.slice(start + 1).join("/");
    if (rest) candidates.push(rest);
  }
  if (start > 0) {
    const rest = segments.slice(start).join("/");
    if (rest && !candidates.includes(rest)) candidates.push(rest);
  }

  return candidates;
}

/**
 * Resolves the single active top-level navigation item index using anchored
 * segment-prefix matching (`slug === prefix || slug.startsWith(prefix + "/")`).
 * Longest matching prefix wins; returns -1 when no item matches.
 */
export function resolveActiveNavIndex(
  nav: readonly DocsNavItem[],
  currentSlug: string,
  currentRoute: string,
): number {
  if (nav.length === 0) return -1;

  const normalizedSlug = normalizeSectionPrefix(currentSlug);
  const candidateSlugs = normalizedSlug ? [normalizedSlug] : deriveFallbackSlugs(currentRoute);
  const normalizedRoute = normalizeRoutePath(currentRoute);

  let bestIndex = -1;
  let bestScore = -1;

  for (let i = 0; i < nav.length; i++) {
    const item = nav[i]!;
    const patterns = item.activeMatch
      ? Array.isArray(item.activeMatch)
        ? item.activeMatch
        : [item.activeMatch]
      : [];

    if (patterns.length > 0) {
      let itemBest = -1;
      for (const rawPattern of patterns) {
        const prefix = normalizeSectionPrefix(rawPattern);
        if (!prefix) continue;
        for (const candidate of candidateSlugs) {
          if (matchesPrefix(candidate, prefix) && prefix.length > itemBest) {
            itemBest = prefix.length;
          }
        }
      }
      if (itemBest > bestScore) {
        bestScore = itemBest;
        bestIndex = i;
      }
      continue;
    }

    if (!item.link.startsWith("http") && normalizeRoutePath(item.link) === normalizedRoute) {
      const score = normalizedRoute.length + 1000;
      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    }
  }

  return bestIndex;
}
