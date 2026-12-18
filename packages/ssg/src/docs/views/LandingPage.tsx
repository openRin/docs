/** @jsxImportSource @openrin/jsx */
import { Column, Container, Icon, Row } from "@openrin/ui/ssr";
import { ArrowRight, Cloud, ExternalLink } from "lucide";
import { routeToHref, withBase } from "../../core/paths.ts";
import type { DocsLandingConfig } from "../types.ts";
import { Footer } from "./Footer.tsx";

export interface LandingPageProps {
  base: string;
  logoHref?: string;
  landing: DocsLandingConfig;
  footerText?: string;
  isZh: boolean;
}

export function LandingPage(props: LandingPageProps) {
  const { landing, base } = props;
  const showcase = landing.showcase;
  const isIframeShowcase = Boolean(showcase?.iframeUrl);
  const lightSrc = showcase?.lightImage ? withBase(base, showcase.lightImage) : "";
  const darkSrc = showcase?.darkImage ? withBase(base, showcase.darkImage) : "";

  const showcaseBar = showcase?.caption ? (
    <div class="rin-showcase-bar">
      {isIframeShowcase && showcase.href ? (
        <a
          href={showcase.href}
          target="_blank"
          rel="noopener noreferrer"
          class="rin-showcase-bar-link"
        >
          <span class="rin-showcase-caption">{showcase.caption}</span>
          <Icon icon={ExternalLink} size={13} />
        </a>
      ) : (
        <>
          <span class="rin-showcase-caption">{showcase.caption}</span>
          {showcase.href ? <Icon icon={ExternalLink} size={13} /> : null}
        </>
      )}
    </div>
  ) : null;

  const showcaseInner = showcase ? (
    <div class="rin-showcase-frame">
      {showcaseBar}
      {isIframeShowcase ? (
        <div class="rin-showcase-embed">
          <iframe
            src={showcase.iframeUrl}
            title={showcase.alt}
            class="rin-showcase-iframe"
            style={showcase.iframeHeight ? `height:${showcase.iframeHeight}px;` : undefined}
            referrerpolicy="no-referrer-when-downgrade"
          />
        </div>
      ) : (
        <>
          {lightSrc ? (
            <img
              src={lightSrc}
              alt={showcase.alt}
              class={darkSrc ? "rin-showcase-img is-light" : "rin-showcase-img"}
            />
          ) : null}
          {darkSrc ? (
            <img src={darkSrc} alt={showcase.alt} class="rin-showcase-img is-dark" />
          ) : null}
        </>
      )}
    </div>
  ) : null;

  return (
    <main class="rin-landing rin-classic-show">
      <section class="rin-hero">
        <Container size="md">
          <Column gap={5} align="center" class="rin-hero-inner">
            {props.logoHref ? (
              <img src={props.logoHref} alt={landing.title} class="rin-hero-mark" />
            ) : null}

            {landing.badge ? <span class="rin-hero-badge">{landing.badge}</span> : null}

            <h1 class="rin-hero-title">{landing.title}</h1>
            <p class="rin-hero-tagline">{landing.tagline}</p>

            <Row gap={3} align="center" wrap={true} justify="center" class="rin-hero-actions">
              {landing.deployCard
                ? (() => {
                    const isExternal = landing.deployCard.href.startsWith("http");
                    const href = isExternal
                      ? landing.deployCard.href
                      : routeToHref(base, landing.deployCard.href, true);
                    return (
                      <a
                        href={href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        class="rin-btn rin-btn-primary"
                      >
                        <Icon icon={Cloud} size={16} />
                        <span>{landing.deployCard.buttonText ?? landing.deployCard.label}</span>
                      </a>
                    );
                  })()
                : null}

              {landing.actions.map((action) => {
                const href = action.link.startsWith("http")
                  ? action.link
                  : routeToHref(base, action.link, true);
                const isExternal = action.link.startsWith("http");
                const cls =
                  action.variant === "secondary"
                    ? "rin-btn rin-btn-secondary"
                    : "rin-btn rin-btn-primary";
                return (
                  <a
                    href={href}
                    class={cls}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                  >
                    <span>{action.text}</span>
                    {isExternal ? (
                      <Icon icon={ExternalLink} size={14} />
                    ) : action.variant !== "secondary" ? (
                      <Icon icon={ArrowRight} size={15} />
                    ) : null}
                  </a>
                );
              })}
            </Row>
          </Column>
        </Container>
      </section>

      {showcaseInner ? (
        <section class="rin-showcase-section">
          {!isIframeShowcase && showcase?.href ? (
            <a
              href={showcase.href}
              target="_blank"
              rel="noopener noreferrer"
              class="rin-showcase-link"
            >
              {showcaseInner}
            </a>
          ) : (
            showcaseInner
          )}
        </section>
      ) : null}

      {landing.projects && landing.projects.length > 0 ? (
        <section class="rin-projects-section">
          <div class="rin-projects-wrap">
            {landing.projectsTitle ? (
              <h2 class="rin-projects-heading">{landing.projectsTitle}</h2>
            ) : null}
            <div class="rin-projects-grid">
              {landing.projects.map((proj) => {
                const href = proj.href.startsWith("http")
                  ? proj.href
                  : routeToHref(base, proj.href, true);
                const repoLink = proj.repoUrl ? (
                  <a
                    href={proj.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="rin-project-repo"
                  >
                    <span>{proj.repoLabel ?? "GitHub"}</span>
                    <Icon icon={ExternalLink} size={12} />
                  </a>
                ) : null;
                return (
                  <div class="rin-project-card">
                    {proj.badge ? (
                      <>
                        <div class="rin-project-top">
                          <span class="rin-project-badge">{proj.badge}</span>
                          {repoLink}
                        </div>
                        <a href={href} class="rin-project-main">
                          <h3 class="rin-project-title">{proj.title}</h3>
                          <p class="rin-project-desc">{proj.description}</p>
                          <span class="rin-project-cta">
                            <span>{props.isZh ? "阅读文档" : "Read docs"}</span>
                            <Icon icon={ArrowRight} size={14} />
                          </span>
                        </a>
                      </>
                    ) : (
                      <>
                        <div class="rin-project-header">
                          <h3 class="rin-project-title">
                            <a href={href} class="rin-project-title-link">
                              {proj.title}
                            </a>
                          </h3>
                          {repoLink}
                        </div>
                        <a href={href} class="rin-project-main">
                          <p class="rin-project-desc">{proj.description}</p>
                          <span class="rin-project-cta">
                            <span>{props.isZh ? "阅读文档" : "Read docs"}</span>
                            <Icon icon={ArrowRight} size={14} />
                          </span>
                        </a>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {landing.features.length > 0 ? (
        <section class="rin-features-section">
          <div class="rin-feature-strip">
            {landing.features.map((feat) => (
              <div class="rin-feature-item">
                <h2 class="rin-feature-title">{feat.title}</h2>
                <p class="rin-feature-desc">{feat.description}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <Footer footerText={props.footerText} isZh={props.isZh} />
    </main>
  );
}
