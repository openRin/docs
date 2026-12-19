/** @jsxImportSource @openrin/jsx */
import { RawHtml } from "@openrin/jsx";
import { Column, Icon, Row, Text } from "@openrin/ui/ssr";
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ExternalLink,
  GitBranch,
} from "lucide";
import type {
  DocsNavItem,
  DocsVariablesConfig,
  ResolvedDocPage,
  ResolvedSidebarGroup,
} from "../types.ts";
import { splitArticleIntro } from "../deploy-wizard.ts";
import { type DocsImageManifest, transformDocsImagesHtml } from "../media-transform.ts";
import { transformDocsVariablesHtml } from "../vars-transform.ts";
import { DeployWizard } from "./DeployWizard.tsx";
import { Footer } from "./Footer.tsx";
import { formatVersionLabel, resolveNavHref, resolveNavIcon } from "./navIcons.ts";

export interface DocPageProps {
  base: string;
  page: ResolvedDocPage;
  nav: DocsNavItem[];
  activeNavIndex: number;
  sidebar: ResolvedSidebarGroup[];
  outlineTitle: string;
  versionId?: string;
  versionLabel?: string;
  legacyNotice?: string;
  latestHomeHref?: string;
  variables?: DocsVariablesConfig;
  imageManifest?: DocsImageManifest;
  showDeployWizard?: boolean;
  isZh: boolean;
  footerText?: string;
}

export function DocPage(props: DocPageProps) {
  const { page, sidebar } = props;
  const toc = page.doc.compiled.toc.filter((h) => h.depth >= 2 && h.depth <= 3);
  const activeSpace = props.activeNavIndex >= 0 ? props.nav[props.activeNavIndex] : props.nav[0];
  const showRootToggle = props.nav.length > 1 && Boolean(activeSpace);
  const rawArticleHtml = props.variables
    ? transformDocsVariablesHtml(page.doc.compiled.renderedHtml, props.variables)
    : page.doc.compiled.renderedHtml;
  const articleHtml = transformDocsImagesHtml(rawArticleHtml, props.imageManifest, props.base);
  const splitIntro = props.showDeployWizard ? splitArticleIntro(articleHtml) : null;

  return (
    <div class="rin-docs-page-wrap">
      <div class="rin-docs-shell">
        <aside
          class="rin-docs-sidebar"
          aria-label={props.isZh ? "文档目录" : "Documentation sidebar"}
        >
          {showRootToggle && activeSpace ? (
            <div class="rin-sidebar-switcher-wrap">
              <div
                class="rin-dropdown rin-space-switcher"
                data-rin-dropdown="true"
                data-open="false"
              >
                <button
                  type="button"
                  class="rin-space-trigger"
                  data-rin-dropdown-trigger="true"
                  aria-expanded="false"
                  aria-label={props.isZh ? "切换文档空间" : "Switch documentation space"}
                >
                  <span class="rin-space-trigger-icon">
                    <Icon icon={resolveNavIcon(activeSpace.icon)} size={16} />
                  </span>
                  <span class="rin-space-trigger-meta">
                    <span class="rin-space-trigger-title">{activeSpace.text}</span>
                    {activeSpace.badge || activeSpace.description ? (
                      <span class="rin-space-trigger-sub">
                        {activeSpace.badge ?? activeSpace.description}
                      </span>
                    ) : null}
                  </span>
                  <Icon icon={ChevronsUpDown} size={14} class="rin-space-trigger-chevron" />
                </button>
                <div class="rin-dropdown-menu rin-space-menu" role="menu">
                  {props.nav.map((item, idx) => {
                    const isCurrent = idx === props.activeNavIndex;
                    return (
                      <a
                        href={resolveNavHref(props.base, item.link)}
                        class={isCurrent ? "rin-space-option is-active" : "rin-space-option"}
                        role="menuitem"
                      >
                        <span class="rin-space-option-icon">
                          <Icon icon={resolveNavIcon(item.icon)} size={15} />
                        </span>
                        <span class="rin-space-option-body">
                          <span class="rin-space-option-head">
                            <span class="rin-space-option-title">{item.text}</span>
                            {item.badge ? (
                              <span class="rin-space-option-badge">{item.badge}</span>
                            ) : null}
                          </span>
                          {item.description ? (
                            <span class="rin-space-option-desc">{item.description}</span>
                          ) : null}
                        </span>
                        {isCurrent ? (
                          <Icon icon={Check} size={14} class="rin-option-check" />
                        ) : null}
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          <div
            class={
              showRootToggle ? "rin-sidebar-scroll has-switcher" : "rin-sidebar-scroll"
            }
          >
            <Column gap={5}>
              {sidebar.map((group) => (
                <div class="rin-sidebar-group">
                  <div class="rin-sidebar-group-title">{group.text}</div>
                  <ul class="rin-sidebar-list">
                    {group.items.map((item) => {
                      const active = item.slug === page.slug;
                      return (
                        <li>
                          <a
                            href={item.href}
                            class={active ? "rin-sidebar-link is-active" : "rin-sidebar-link"}
                            aria-current={active ? "page" : undefined}
                          >
                            {item.text}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </Column>
          </div>
        </aside>

        <main class="rin-docs-main">
          <div class="rin-docs-content rin-classic-show">
            <div class="rin-docs-article-card">
              {props.legacyNotice ? (
                <div class="rin-legacy-banner" role="note">
                  <Row gap={2} align="center" justify="between" wrap={true}>
                    <Row gap={2} align="center" wrap={true}>
                      <Icon icon={AlertTriangle} size={16} />
                      <span class="rin-legacy-badge">
                        {formatVersionLabel(
                          props.versionId ?? page.version,
                          props.versionLabel ?? "Legacy",
                        )}
                      </span>
                      <Text size="sm" class="rin-legacy-text">
                        {props.legacyNotice}
                      </Text>
                    </Row>
                    {props.latestHomeHref ? (
                      <a href={props.latestHomeHref} class="rin-legacy-link">
                        {props.isZh ? "查看最新文档 →" : "Go to latest →"}
                      </a>
                    ) : null}
                  </Row>
                </div>
              ) : null}

              {toc.length > 0 ? (
                <details class="rin-mobile-toc">
                  <summary>{props.outlineTitle}</summary>
                  <ul class="rin-toc-list" style="margin-top: 0.625rem;">
                    {toc.map((item) => (
                      <li class={item.depth === 3 ? "rin-toc-item is-sub" : "rin-toc-item"}>
                        <a href={`#${item.id}`} class="rin-toc-link">
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}

              {props.showDeployWizard && splitIntro ? (
                <>
                  {splitIntro.introHtml ? (
                    <article class="rin-prose rin-docs-prose rin-docs-prose-intro">
                      <RawHtml html={splitIntro.introHtml} />
                    </article>
                  ) : null}
                  <DeployWizard
                    isZh={props.isZh}
                    varsStorageKey={props.variables?.storageKey}
                  />
                  {splitIntro.bodyHtml.trim() ? (
                    <article class="rin-prose rin-docs-prose rin-docs-prose-body">
                      <RawHtml html={splitIntro.bodyHtml} />
                    </article>
                  ) : null}
                </>
              ) : (
                <article class="rin-prose rin-docs-prose">
                  <RawHtml html={articleHtml} />
                </article>
              )}

              {page.sourceRepo ? (
                <div class="rin-doc-source-bar">
                  <a
                    href={page.sourceRepo.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="rin-doc-repo-badge"
                  >
                    <Icon icon={GitBranch} size={13} />
                    <span>{page.sourceRepo.label}</span>
                  </a>
                  <a
                    href={page.sourceRepo.editUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="rin-doc-edit-link"
                  >
                    <span>
                      {props.isZh ? "在 GitHub 查看或编辑此页" : "Edit this page on GitHub"}
                    </span>
                    <Icon icon={ExternalLink} size={13} />
                  </a>
                </div>
              ) : null}
            </div>

            {page.prev || page.next ? (
              <nav class="rin-pager" aria-label={props.isZh ? "上下篇" : "Pagination"}>
                {page.prev ? (
                  <a href={page.prev.href} class="rin-pager-card rin-pager-prev">
                    <span class="rin-pager-label">
                      <Icon icon={ChevronLeft} size={14} />
                      <span>{props.isZh ? "上一篇" : "Previous"}</span>
                    </span>
                    <span class="rin-pager-title">{page.prev.text}</span>
                  </a>
                ) : (
                  <div />
                )}

                {page.next ? (
                  <a href={page.next.href} class="rin-pager-card rin-pager-next">
                    <span class="rin-pager-label">
                      <span>{props.isZh ? "下一篇" : "Next"}</span>
                      <Icon icon={ChevronRight} size={14} />
                    </span>
                    <span class="rin-pager-title">{page.next.text}</span>
                  </a>
                ) : null}
              </nav>
            ) : null}
          </div>

          <aside class="rin-docs-toc" aria-label={props.outlineTitle}>
            {toc.length > 0 ? (
              <div class="rin-toc-card" data-rin-toc="true">
                <div class="rin-toc-title">{props.outlineTitle}</div>
                <ul class="rin-toc-list">
                  {toc.map((item) => (
                    <li class={item.depth === 3 ? "rin-toc-item is-sub" : "rin-toc-item"}>
                      <a href={`#${item.id}`} class="rin-toc-link" title={item.text}>
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </main>
      </div>

      <Footer footerText={props.footerText} isZh={props.isZh} />
    </div>
  );
}
