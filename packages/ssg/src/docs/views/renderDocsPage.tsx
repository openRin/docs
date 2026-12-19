/** @jsxImportSource @openrin/jsx */
import { renderHtmlDocument } from "@openrin/jsx";
import type { RenderContext } from "../../types.ts";
import type { DocsImageManifest } from "../media-transform.ts";
import { resolveActiveNavIndex } from "../nav.ts";
import type {
  DocsLandingConfig,
  DocsNavItem,
  DocsVariablesConfig,
  ResolvedDocPage,
  ResolvedSidebarGroup,
  SwitchOption,
} from "../types.ts";
import { DocPage } from "./DocPage.tsx";
import { DocumentShell } from "./DocumentShell.tsx";
import { Header } from "./Header.tsx";
import { LandingPage } from "./LandingPage.tsx";
import { NotFoundPage } from "./NotFoundPage.tsx";

export interface DocsShellRenderInput {
  ctx: RenderContext;
  title: string;
  description: string;
  lang: string;
  iconHref?: string;
  logoHref?: string;
  homeHref: string;
  clientScriptHref: string;
  searchIndexHref: string;
  nav: DocsNavItem[];
  versions: SwitchOption[];
  locales: SwitchOption[];
  githubUrl?: string;
  variables?: DocsVariablesConfig;
  isZh: boolean;
}

export function renderLandingRoute(
  input: DocsShellRenderInput & {
    siteTitle: string;
    landing: DocsLandingConfig;
    footerText?: string;
  },
): string {
  const activeNavIndex = resolveActiveNavIndex(input.nav, "", input.ctx.route);
  return renderHtmlDocument(
    <DocumentShell
      title={input.title}
      description={input.description}
      lang={input.lang}
      iconHref={input.iconHref}
      styles={input.ctx.styles}
      clientScriptHref={input.clientScriptHref}
      searchIndexHref={input.searchIndexHref}
      variables={input.variables}
      isZh={input.isZh}
    >
      <Header
        title={input.siteTitle}
        logoHref={input.logoHref}
        homeHref={input.homeHref}
        base={input.ctx.base}
        currentRoute={input.ctx.route}
        nav={input.nav}
        activeNavIndex={activeNavIndex}
        versions={input.versions}
        locales={input.locales}
        githubUrl={input.githubUrl}
        variables={input.variables}
        showMenuButton={false}
        isZh={input.isZh}
      />
      <LandingPage
        base={input.ctx.base}
        logoHref={input.logoHref}
        landing={input.landing}
        footerText={input.footerText}
        isZh={input.isZh}
      />
    </DocumentShell>,
  );
}

export function renderDocRoute(
  input: DocsShellRenderInput & {
    siteTitle: string;
    page: ResolvedDocPage;
    sidebar: ResolvedSidebarGroup[];
    outlineTitle: string;
    versionId?: string;
    versionLabel?: string;
    legacyNotice?: string;
    latestHomeHref?: string;
    imageManifest?: DocsImageManifest;
    showDeployWizard?: boolean;
    footerText?: string;
  },
): string {
  const activeNavIndex = resolveActiveNavIndex(input.nav, input.page.slug, input.ctx.route);
  return renderHtmlDocument(
    <DocumentShell
      title={input.title}
      description={input.description}
      lang={input.lang}
      iconHref={input.iconHref}
      styles={input.ctx.styles}
      clientScriptHref={input.clientScriptHref}
      searchIndexHref={input.searchIndexHref}
      variables={input.variables}
      isZh={input.isZh}
    >
      <Header
        title={input.siteTitle}
        logoHref={input.logoHref}
        homeHref={input.homeHref}
        base={input.ctx.base}
        currentRoute={input.ctx.route}
        currentSlug={input.page.slug}
        nav={input.nav}
        activeNavIndex={activeNavIndex}
        sidebar={input.sidebar}
        versions={input.versions}
        locales={input.locales}
        githubUrl={input.githubUrl}
        variables={input.variables}
        showMenuButton={true}
        isZh={input.isZh}
      />
      <DocPage
        base={input.ctx.base}
        page={input.page}
        nav={input.nav}
        activeNavIndex={activeNavIndex}
        sidebar={input.sidebar}
        outlineTitle={input.outlineTitle}
        versionId={input.versionId}
        versionLabel={input.versionLabel}
        legacyNotice={input.legacyNotice}
        latestHomeHref={input.latestHomeHref}
        variables={input.variables}
        imageManifest={input.imageManifest}
        showDeployWizard={input.showDeployWizard}
        isZh={input.isZh}
        footerText={input.footerText}
      />
    </DocumentShell>,
  );
}

export function renderNotFoundRoute(
  input: DocsShellRenderInput & {
    siteTitle: string;
  },
): string {
  const activeNavIndex = resolveActiveNavIndex(input.nav, "", input.ctx.route);
  return renderHtmlDocument(
    <DocumentShell
      title={input.title}
      description={input.description}
      lang={input.lang}
      iconHref={input.iconHref}
      styles={input.ctx.styles}
      clientScriptHref={input.clientScriptHref}
      searchIndexHref={input.searchIndexHref}
      variables={input.variables}
      isZh={input.isZh}
    >
      <Header
        title={input.siteTitle}
        logoHref={input.logoHref}
        homeHref={input.homeHref}
        base={input.ctx.base}
        currentRoute={input.ctx.route}
        nav={input.nav}
        activeNavIndex={activeNavIndex}
        versions={input.versions}
        locales={input.locales}
        githubUrl={input.githubUrl}
        variables={input.variables}
        showMenuButton={false}
        isZh={input.isZh}
      />
      <NotFoundPage homeHref={input.homeHref} isZh={input.isZh} />
    </DocumentShell>,
  );
}
