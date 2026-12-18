/** @jsxImportSource @openrin/jsx */
import { Column, Icon, type IconNode, Row, Text } from "@openrin/ui/ssr";
import { Moon, SlidersHorizontal, Sun, X } from "lucide";
import { withBase } from "../../core/paths.ts";
import type {
  DocsNavItem,
  DocsVariablesConfig,
  ResolvedSidebarGroup,
  SwitchOption,
} from "../types.ts";
import { formatVersionLabel, resolveNavHref, resolveNavIcon } from "./navIcons.ts";

export interface MobileDrawerProps {
  title: string;
  base: string;
  currentSlug?: string;
  nav: DocsNavItem[];
  activeNavIndex: number;
  sidebar?: ResolvedSidebarGroup[];
  versions: SwitchOption[];
  locales: SwitchOption[];
  githubUrl?: string;
  githubIcon: IconNode;
  variables?: DocsVariablesConfig;
  isZh: boolean;
}

export function MobileDrawer(props: MobileDrawerProps) {
  return (
    <>
      <div class="rin-mobile-backdrop" data-rin-mobile-backdrop="true" data-open="false" />
      <aside
        class="rin-mobile-drawer"
        data-rin-mobile-drawer="true"
        data-open="false"
        aria-label={props.isZh ? "移动端导航" : "Mobile navigation"}
      >
        <Row justify="between" align="center" class="rin-mobile-drawer-head">
          <Text as="span" weight="bold" size="md">
            {props.title}
          </Text>
          <button
            type="button"
            class="rin-icon-btn rin-mobile-close"
            data-rin-mobile-close="true"
            aria-label={props.isZh ? "关闭菜单" : "Close menu"}
          >
            <Icon icon={X} size={17} />
          </button>
        </Row>

        <Column gap={4}>
          {props.versions.length > 1 || props.locales.length > 1 ? (
            <Column gap={2}>
              {props.versions.length > 1 ? (
                <div class="rin-mobile-switch-row">
                  {props.versions.map((v) => (
                    <a
                      href={v.href}
                      class={
                        v.active ? "rin-mobile-switch-pill is-active" : "rin-mobile-switch-pill"
                      }
                    >
                      {formatVersionLabel(v.id, v.label)}
                    </a>
                  ))}
                </div>
              ) : null}

              {props.locales.length > 1 ? (
                <div class="rin-mobile-switch-row">
                  {props.locales.map((l) => (
                    <a
                      href={l.href}
                      class={
                        l.active ? "rin-mobile-switch-pill is-active" : "rin-mobile-switch-pill"
                      }
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </Column>
          ) : null}

          {props.nav.length > 0 ? (
            <nav
              class="rin-mobile-spaces"
              aria-label={props.isZh ? "文档空间" : "Documentation spaces"}
            >
              <div class="rin-sidebar-group-title">
                {props.isZh ? "文档空间" : "Spaces"}
              </div>
              <div class="rin-mobile-space-list">
                {props.nav.map((item, idx) => {
                  const isActive = idx === props.activeNavIndex;
                  return (
                    <a
                      href={resolveNavHref(props.base, item.link)}
                      class={
                        isActive ? "rin-mobile-space-link is-active" : "rin-mobile-space-link"
                      }
                      aria-current={isActive ? "page" : undefined}
                    >
                      <span class="rin-mobile-space-main">
                        {item.icon ? (
                          <Icon icon={resolveNavIcon(item.icon)} size={15} />
                        ) : null}
                        <span>{item.text}</span>
                      </span>
                      {item.badge ? (
                        <span class="rin-mobile-space-badge">{item.badge}</span>
                      ) : null}
                    </a>
                  );
                })}
              </div>
            </nav>
          ) : null}

          {props.sidebar && props.sidebar.length > 0 ? (
            <Column gap={4} class="rin-mobile-sidebar-section">
              {props.sidebar.map((group) => (
                <div class="rin-sidebar-group">
                  <div class="rin-sidebar-group-title">{group.text}</div>
                  <ul class="rin-sidebar-list">
                    {group.items.map((item) => {
                      const active = item.slug === props.currentSlug;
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
          ) : null}

          {props.variables ? (
            <div class="rin-mobile-vars-row">
              <button
                type="button"
                class="rin-mobile-action-pill rin-mobile-vars-pill"
                data-rin-vars-trigger="true"
              >
                <Icon icon={SlidersHorizontal} size={15} />
                <span>{props.variables.buttonLabel ?? (props.isZh ? "配置域名" : "My Domain")}</span>
                <span class="rin-vars-count" data-rin-vars-count="true" hidden={true} />
              </button>
            </div>
          ) : null}

          <Row gap={2} align="center" class="rin-mobile-drawer-foot">
            <button
              type="button"
              class="rin-mobile-action-pill rin-theme-btn"
              data-rin-theme-toggle="true"
            >
              <span class="rin-icon-sun">
                <Icon icon={Sun} size={15} />
              </span>
              <span class="rin-icon-moon">
                <Icon icon={Moon} size={15} />
              </span>
              <span>{props.isZh ? "切换主题" : "Theme"}</span>
            </button>

            {props.githubUrl ? (
              <a
                href={withBase(props.base, props.githubUrl)}
                target="_blank"
                rel="noopener noreferrer"
                class="rin-mobile-action-pill"
              >
                <Icon icon={props.githubIcon} size={15} />
                <span>GitHub</span>
              </a>
            ) : null}
          </Row>
        </Column>
      </aside>
    </>
  );
}
