/** @jsxImportSource @openrin/jsx */
import { Icon, type IconNode, Text } from "@openrin/ui/ssr";
import { Check, ChevronDown, GitBranch, Globe, Menu, Moon, Search, Sun } from "lucide";
import { withBase } from "../../core/paths.ts";
import { resolveActiveNavIndex } from "../nav.ts";
import type {
  DocsNavItem,
  ResolvedDocSourceRepo,
  ResolvedSidebarGroup,
  SwitchOption,
} from "../types.ts";
import { Kbd } from "./Kbd.tsx";
import { MobileDrawer } from "./MobileDrawer.tsx";
import { formatVersionLabel, resolveNavHref, resolveNavIcon } from "./navIcons.ts";

const GITHUB_ICON: IconNode = [
  [
    "path",
    {
      d: "M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4",
    },
  ],
  ["path", { d: "M9 18c-4.51 2-5-2-7-2" }],
];

export interface HeaderProps {
  title: string;
  logoHref?: string;
  homeHref: string;
  base: string;
  currentRoute: string;
  currentSlug?: string;
  nav: DocsNavItem[];
  activeNavIndex?: number;
  sourceRepo?: ResolvedDocSourceRepo;
  sidebar?: ResolvedSidebarGroup[];
  versions: SwitchOption[];
  locales: SwitchOption[];
  githubUrl?: string;
  showMenuButton?: boolean;
  isZh: boolean;
}

export function Header(props: HeaderProps) {
  const activeVersion = props.versions.find((v) => v.active) ?? props.versions[0];
  const activeLocale = props.locales.find((l) => l.active) ?? props.locales[0];
  const activeNavIndex =
    props.activeNavIndex ??
    resolveActiveNavIndex(props.nav, props.currentSlug ?? "", props.currentRoute);
  const searchPrompt = props.isZh ? "搜索文档、SDK、插件..." : "Search docs, SDK, plugins...";

  return (
    <>
      <div class="rin-docs-glow" aria-hidden="true" />
      <header class="rin-docs-header">
        <div class="rin-header-top">
          <div class="rin-header-top-inner">
            <div class="rin-header-left">
              <a href={props.homeHref} class="rin-docs-brand">
                {props.logoHref ? (
                  <img src={props.logoHref} alt={props.title} class="rin-docs-logo" />
                ) : null}
                <Text as="span" weight="bold" size="lg" class="rin-docs-brand-title">
                  {props.title}
                </Text>
              </a>

              {props.versions.length > 1 && activeVersion ? (
                <>
                  <span class="rin-header-divider rin-desktop-only" aria-hidden="true">
                    /
                  </span>
                  <div
                    class="rin-dropdown rin-version-dropdown rin-desktop-only"
                    data-rin-dropdown="true"
                    data-open="false"
                  >
                    <button
                      type="button"
                      class={
                        activeVersion.isLegacy
                          ? "rin-version-trigger is-legacy"
                          : "rin-version-trigger"
                      }
                      data-rin-dropdown-trigger="true"
                      aria-expanded="false"
                      aria-label={props.isZh ? "切换文档版本" : "Switch docs version"}
                    >
                      <span>{formatVersionLabel(activeVersion.id, activeVersion.label)}</span>
                      <Icon icon={ChevronDown} size={13} />
                    </button>
                    <div class="rin-dropdown-menu rin-version-menu" role="menu">
                      {props.versions.map((v) => (
                        <a
                          href={v.href}
                          class={v.active ? "rin-version-option is-active" : "rin-version-option"}
                          role="menuitem"
                        >
                          <span class="rin-version-option-head">
                            <span class="rin-version-option-label">
                              {formatVersionLabel(v.id, v.label)}
                            </span>
                            {v.badge ? (
                              <span
                                class={
                                  v.isLegacy
                                    ? "rin-version-badge is-legacy"
                                    : "rin-version-badge is-latest"
                                }
                              >
                                {v.badge}
                              </span>
                            ) : null}
                            {v.active ? (
                              <Icon icon={Check} size={14} class="rin-option-check" />
                            ) : null}
                          </span>
                          {v.description ? (
                            <span class="rin-version-option-desc">{v.description}</span>
                          ) : null}
                        </a>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            <div class="rin-header-center">
              <button
                type="button"
                class="rin-search-trigger"
                data-rin-search-trigger="true"
                aria-label={props.isZh ? "搜索文档" : "Search docs"}
              >
                <Icon icon={Search} size={15} class="rin-search-trigger-icon" />
                <span class="rin-search-label">{searchPrompt}</span>
                <Kbd keys={["cmd", "K"]} class="rin-hide-sm" />
              </button>
            </div>

            <div class="rin-header-right">
              {props.locales.length > 1 && activeLocale ? (
                <div
                  class="rin-dropdown rin-desktop-only"
                  data-rin-dropdown="true"
                  data-open="false"
                >
                  <button
                    type="button"
                    class="rin-dropdown-trigger"
                    data-rin-dropdown-trigger="true"
                    aria-expanded="false"
                    aria-label={props.isZh ? "切换语言" : "Switch language"}
                  >
                    <Icon icon={Globe} size={14} />
                    <span>{activeLocale.label}</span>
                    <Icon icon={ChevronDown} size={13} />
                  </button>
                  <div class="rin-dropdown-menu" role="menu">
                    {props.locales.map((l) => (
                      <a
                        href={l.href}
                        class={l.active ? "rin-dropdown-item is-active" : "rin-dropdown-item"}
                        role="menuitem"
                      >
                        <span>{l.label}</span>
                        {l.active ? <Icon icon={Check} size={14} class="rin-option-check" /> : null}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}

              <button
                type="button"
                class="rin-icon-btn rin-theme-btn rin-desktop-only"
                data-rin-theme-toggle="true"
                aria-label={props.isZh ? "切换深色/浅色模式" : "Toggle color theme"}
              >
                <span class="rin-icon-sun">
                  <Icon icon={Sun} size={16} />
                </span>
                <span class="rin-icon-moon">
                  <Icon icon={Moon} size={16} />
                </span>
              </button>

              {props.githubUrl ? (
                <a
                  href={withBase(props.base, props.githubUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="rin-icon-btn rin-desktop-only"
                  aria-label="GitHub"
                >
                  <Icon icon={GITHUB_ICON} size={16} />
                </a>
              ) : null}

              <button
                type="button"
                class="rin-icon-btn rin-mobile-only"
                data-rin-search-trigger="true"
                aria-label={props.isZh ? "搜索文档" : "Search docs"}
              >
                <Icon icon={Search} size={16} />
              </button>

              <button
                type="button"
                class="rin-icon-btn rin-mobile-only"
                data-rin-menu-toggle="true"
                aria-expanded="false"
                aria-label={props.isZh ? "打开导航菜单" : "Open menu"}
              >
                <Icon icon={Menu} size={17} />
              </button>
            </div>
          </div>
        </div>

        {props.nav.length > 0 ? (
          <div class="rin-header-tabs">
            <div
              class={
                props.sourceRepo
                  ? "rin-header-tabs-inner is-doc"
                  : "rin-header-tabs-inner is-centered"
              }
            >
              <nav
                class="rin-tabs-nav"
                aria-label={props.isZh ? "主导航" : "Main navigation"}
              >
                {props.nav.map((item, idx) => {
                  const href = resolveNavHref(props.base, item.link);
                  const isActive = idx === activeNavIndex;
                  return (
                    <a
                      href={href}
                      class={isActive ? "rin-nav-link is-active" : "rin-nav-link"}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {item.icon ? (
                        <Icon icon={resolveNavIcon(item.icon)} size={14} class="rin-nav-link-icon" />
                      ) : null}
                      <span>{item.text}</span>
                    </a>
                  );
                })}
              </nav>

              {props.sourceRepo ? (
                <a
                  href={props.sourceRepo.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="rin-header-repo-pill"
                  title={
                    props.isZh
                      ? `查看 ${props.sourceRepo.label} 仓库`
                      : `Open ${props.sourceRepo.label} on GitHub`
                  }
                >
                  <Icon icon={GitBranch} size={13} />
                  <span class="rin-header-repo-name">{props.sourceRepo.label}</span>
                  {props.sourceRepo.branch ? (
                    <>
                      <span class="rin-header-repo-dot" aria-hidden="true">
                        ·
                      </span>
                      <span class="rin-header-repo-branch">{props.sourceRepo.branch}</span>
                    </>
                  ) : null}
                </a>
              ) : null}
            </div>
          </div>
        ) : null}
      </header>

      <MobileDrawer
        title={props.title}
        base={props.base}
        currentSlug={props.currentSlug}
        nav={props.nav}
        activeNavIndex={activeNavIndex}
        sidebar={props.sidebar}
        versions={props.versions}
        locales={props.locales}
        githubUrl={props.githubUrl}
        githubIcon={GITHUB_ICON}
        isZh={props.isZh}
      />
    </>
  );
}
