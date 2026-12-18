import type { IconNode } from "@openrin/ui/ssr";
import {
  Activity,
  Blocks,
  BookOpen,
  Cpu,
  Layers,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide";
import { routeToHref } from "../../core/paths.ts";
import type { DocsNavIconName } from "../types.ts";

const NAV_ICON_MAP: Record<DocsNavIconName, IconNode> = {
  book: BookOpen,
  blocks: Blocks,
  cpu: Cpu,
  activity: Activity,
  sparkles: Sparkles,
  wrench: Wrench,
  layers: Layers,
  terminal: Terminal,
};

export function resolveNavIcon(name?: DocsNavIconName): IconNode {
  return name ? NAV_ICON_MAP[name] : BookOpen;
}

export function resolveNavHref(base: string, link: string): string {
  return link.startsWith("http") ? link : routeToHref(base, link, true);
}

export function formatVersionLabel(id: string, label: string): string {
  const cleanId = id.trim();
  const cleanLabel = label.trim();
  if (!cleanId) return cleanLabel;
  if (!cleanLabel) return cleanId;
  if (cleanLabel.toLowerCase().startsWith(cleanId.toLowerCase())) {
    return cleanLabel;
  }
  return `${cleanId} · ${cleanLabel}`;
}
