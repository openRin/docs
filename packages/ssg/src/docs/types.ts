import type { BrowserMarkdownOptions } from "@openrin/markdown";
import type { MarkdownDocument } from "../types.ts";

export type DocsNavIconName =
  | "book"
  | "blocks"
  | "cpu"
  | "activity"
  | "sparkles"
  | "wrench"
  | "layers"
  | "terminal";

export interface DocsNavItem {
  text: string;
  link: string;
  activeMatch?: string | string[];
  icon?: DocsNavIconName;
  description?: string;
  badge?: string;
}

export interface DocsSidebarItem {
  text: string;
  /** Document slug relative to locale root, e.g. "guide/quick-start" or "" for index */
  slug: string;
}

export interface DocsSidebarGroup {
  text: string;
  items: DocsSidebarItem[];
}

export interface DocsLandingAction {
  text: string;
  link: string;
  variant?: "primary" | "secondary";
}

export interface DocsLandingFeature {
  title: string;
  description: string;
  icon?: "zap" | "layers" | "plug" | "terminal" | "shield" | "globe";
}

export interface DocsLandingDeployCard {
  label: string;
  description?: string;
  href: string;
  buttonText?: string;
  buttonImageUrl?: string;
}

export interface DocsLandingShowcase {
  iframeUrl?: string;
  iframeHeight?: number;
  lightImage?: string;
  darkImage?: string;
  alt: string;
  caption?: string;
  href?: string;
}

export interface DocsLandingProject {
  badge?: string;
  title: string;
  description: string;
  href: string;
  repoUrl?: string;
  repoLabel?: string;
}

export interface DocsRepoSourceConfig {
  /** Slug prefix inside the merged docs tree, e.g. "" for root, "sdk" for sdk/*, "stats" for stats/* */
  prefix: string;
  /** GitHub owner/repo, e.g. "openRin/sdk" */
  repo: string;
  /** Git branch or ref for "Edit on GitHub" links */
  branch: string;
  /** Path to the docs directory inside the repo (e.g. "docs") */
  docsPath?: string;
  /** Optional display badge label (defaults to repo) */
  label?: string;
}

export interface DocsLandingConfig {
  badge?: string;
  title: string;
  tagline: string;
  actions: DocsLandingAction[];
  deployCard?: DocsLandingDeployCard;
  showcase?: DocsLandingShowcase;
  quickStartCommand?: string;
  quickStartLabel?: string;
  projectsTitle?: string;
  projects?: DocsLandingProject[];
  featuresTitle?: string;
  features: DocsLandingFeature[];
}

export type DocsSidebarConfig = DocsSidebarGroup[] | Record<string, DocsSidebarGroup[]>;

export interface DocsVariableField {
  readonly key: string;
  readonly defaultValue: string;
  readonly aliases?: readonly string[];
  readonly label: string;
  readonly placeholder?: string;
  readonly hint?: string;
  readonly normalize?: "host" | "identifier" | "raw";
}

export interface DocsVariablesConfig {
  readonly storageKey?: string;
  readonly buttonLabel?: string;
  readonly title?: string;
  readonly description?: string;
  readonly resetLabel?: string;
  readonly saveLabel?: string;
  readonly fields: readonly DocsVariableField[];
}

export interface DocsLocaleConfig {
  id: string;
  label: string;
  dir: string;
  title?: string;
  description?: string;
  outlineTitle?: string;
  nav?: DocsNavItem[];
  sidebar?: DocsSidebarConfig;
  landing?: DocsLandingConfig;
  readonly variables?: DocsVariablesConfig;
}

export interface DocsVersionConfig {
  id: string;
  label: string;
  badge?: string | Record<string, string>;
  description?: string | Record<string, string>;
  rootDir: string;
  isLegacy?: boolean;
  legacyNotice?: Record<string, string>;
  landing?: boolean;
  repoSources?: DocsRepoSourceConfig[];
  locales: DocsLocaleConfig[];
}

export interface DocsMermaidConfig {
  /** Enable browser-side Mermaid rendering (default: true). */
  enabled?: boolean;
  /** ESM (or UMD) script URL loaded in the browser only on pages with Mermaid blocks. */
  scriptUrl?: string;
  /** Optional fallback script URL if scriptUrl fails to load. */
  fallbackScriptUrl?: string;
  /** Optional stylesheet URL injected in the browser when Mermaid blocks are present. */
  cssUrl?: string;
}

export interface DocsSiteConfig {
  title: string;
  description?: string;
  icon?: string;
  logo?: string;
  githubUrl?: string;
  outDir: string;
  base?: string;
  siteUrl?: string;
  publicDir?: string;
  styles?: string[];
  defaultVersion: string;
  defaultLocale: string;
  versions: DocsVersionConfig[];
  markdown?: BrowserMarkdownOptions;
  mermaid?: boolean | DocsMermaidConfig;
  readonly variables?: DocsVariablesConfig | Record<string, DocsVariablesConfig>;
  readonly deployWizardSlugs?: readonly string[];
  footer?: Record<string, string>;
}

export interface ResolvedSidebarItem {
  text: string;
  slug: string;
  href: string;
  routePath: string;
}

export interface ResolvedSidebarGroup {
  text: string;
  items: ResolvedSidebarItem[];
}

export interface ResolvedDocSourceRepo {
  repo: string;
  branch: string;
  label: string;
  repoUrl: string;
  editUrl: string;
}

export interface ResolvedDocPage {
  version: string;
  locale: string;
  slug: string;
  routePath: string;
  href: string;
  doc: MarkdownDocument;
  prev?: ResolvedSidebarItem;
  next?: ResolvedSidebarItem;
  sourceRepo?: ResolvedDocSourceRepo;
}

export interface DocsSearchEntry {
  title: string;
  section?: string;
  url: string;
  excerpt: string;
}

export interface SwitchOption {
  id: string;
  label: string;
  href: string;
  active: boolean;
  badge?: string;
  description?: string;
  isLegacy?: boolean;
}

export interface LoadedLocaleBundle {
  version: DocsVersionConfig;
  locale: DocsLocaleConfig;
  routePrefix: string;
  homeRoute: string;
  homeHref: string;
  pages: ResolvedDocPage[];
  sidebar: ResolvedSidebarGroup[];
  sidebarSections?: Record<string, ResolvedSidebarGroup[]>;
  searchAssetPath: string;
  searchAssetHref: string;
  searchJson: string;
}
