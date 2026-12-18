/** @jsxImportSource @openrin/jsx */
import type { SsrNode } from "@openrin/jsx";
import { Icon } from "@openrin/ui/ssr";
import {
  Check,
  Copy,
  ExternalLink,
  Info,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide";
import { DEFAULT_VARS_STORAGE_KEY } from "../client-vars.ts";
import {
  buildCloudflareTokenUrl,
  buildSetupUrl,
  CF_ACCOUNT_ID_URL,
  CF_PERMISSION_DETAILS,
  CF_WORKERS_DASH_URL,
  DEFAULT_SITE_DOMAIN,
  MINIMAL_CF_PERMISSIONS,
  RECOMMENDED_CF_PERMISSIONS,
  TEMPLATE_GENERATE_URL,
  WIZARD_STORAGE_KEY,
} from "../deploy-wizard.ts";
import { getDeployWizardCopy } from "../deploy-wizard-copy.ts";

export interface DeployWizardProps {
  isZh: boolean;
  varsStorageKey?: string;
}

function WizardStep(props: {
  step: number;
  title: string;
  isZh: boolean;
  markDoneTitle: string;
  isLast?: boolean;
  children?: SsrNode;
}) {
  return (
    <li class={props.isLast ? "rin-wizard-step is-last" : "rin-wizard-step"} data-rin-wizard-step={String(props.step)}>
      <div class="rin-wizard-rail">
        <button
          type="button"
          class="rin-wizard-step-check"
          data-rin-wizard-step-toggle={String(props.step)}
          aria-pressed="false"
          aria-label={props.isZh ? `标记第 ${props.step} 步已完成` : `Mark step ${props.step} as done`}
          title={props.markDoneTitle}
        >
          <span class="rin-wizard-step-num">{props.step}</span>
          <span class="rin-wizard-step-tick" aria-hidden="true">
            <Icon icon={Check} size={13} />
          </span>
        </button>
        {props.isLast ? null : <span class="rin-wizard-line" aria-hidden="true" />}
      </div>
      <div class="rin-wizard-step-body">
        <h3 class="rin-wizard-step-title">{props.title}</h3>
        {props.children}
      </div>
    </li>
  );
}

function CopyPill(props: {
  label?: string;
  value: string;
  valueAttr?: string;
  copyLabel: string;
  copiedLabel: string;
  isZh: boolean;
}) {
  return (
    <span class="rin-wizard-copy-pill">
      {props.label ? <span class="rin-wizard-pill-label">{props.label}</span> : null}
      <code class="rin-wizard-pill-code" data-rin-wizard-value={props.valueAttr}>
        {props.value}
      </code>
      <button
        type="button"
        class="rin-wizard-pill-btn"
        data-rin-wizard-copy={props.value}
        data-rin-wizard-copy-from={props.valueAttr}
        data-copied-label={props.copiedLabel}
        aria-label={props.isZh ? `复制 ${props.value}` : `Copy ${props.value}`}
      >
        <Icon icon={Copy} size={12} />
        <span data-rin-copy-text="true">{props.copyLabel}</span>
      </button>
    </span>
  );
}

export function DeployWizard(props: DeployWizardProps) {
  const { isZh } = props;
  const t = getDeployWizardCopy(isZh);
  const varsStorageKey = props.varsStorageKey || DEFAULT_VARS_STORAGE_KEY;
  const minimalTokenUrl = buildCloudflareTokenUrl("minimal");
  const recommendedTokenUrl = buildCloudflareTokenUrl("recommended");
  const defaultSetupUrl = buildSetupUrl("recommended", DEFAULT_SITE_DOMAIN) ?? "";

  const clientConfig = JSON.stringify({
    isZh,
    wizardStorageKey: WIZARD_STORAGE_KEY,
    varsStorageKey,
    defaultSiteDomain: DEFAULT_SITE_DOMAIN,
    minimalTokenUrl,
    recommendedTokenUrl,
    minimalPermCount: MINIMAL_CF_PERMISSIONS.length,
    recommendedPermCount: RECOMMENDED_CF_PERMISSIONS.length,
  });

  return (
    <section
      class="rin-wizard"
      data-rin-deploy-wizard="true"
      data-mode="recommended"
      data-rin-wizard-config={clientConfig}
      aria-labelledby="rin-wizard-heading"
    >
      <header class="rin-wizard-header">
        <div class="rin-wizard-header-main">
          <span class="rin-wizard-header-icon" aria-hidden="true">
            <Icon icon={Rocket} size={16} />
          </span>
          <div class="rin-wizard-header-copy">
            <h2 id="rin-wizard-heading" class="rin-wizard-title">{t.heading}</h2>
            <p class="rin-wizard-subtitle">{t.subtitle}</p>
          </div>
        </div>
        <div class="rin-wizard-header-meta">
          <span class="rin-wizard-progress" data-rin-wizard-progress="true">{t.progressZero}</span>
          <button type="button" class="rin-wizard-reset-btn" data-rin-wizard-reset="true" hidden={true} title={t.resetTitle}>
            <Icon icon={RotateCcw} size={13} />
            <span>{t.resetLabel}</span>
          </button>
        </div>
      </header>

      <ol class="rin-wizard-steps">
        <WizardStep step={1} title={t.step1Title} isZh={isZh} markDoneTitle={t.markDoneTitle}>
          <div class="rin-wizard-modes" role="radiogroup" aria-label={t.modeGroupLabel}>
            <button type="button" role="radio" aria-checked="true" class="rin-wizard-mode-card is-active" data-rin-wizard-mode="recommended">
              <span class="rin-wizard-mode-top">
                <span class="rin-wizard-mode-name">
                  <Icon icon={Sparkles} size={14} />
                  <span>{t.recName}</span>
                </span>
                <span class="rin-wizard-mode-badge is-accent">{t.recBadge}</span>
              </span>
              <span class="rin-wizard-mode-desc">{t.recDesc}</span>
            </button>
            <button type="button" role="radio" aria-checked="false" class="rin-wizard-mode-card" data-rin-wizard-mode="minimal">
              <span class="rin-wizard-mode-top">
                <span class="rin-wizard-mode-name">
                  <Icon icon={Zap} size={14} />
                  <span>{t.minName}</span>
                </span>
                <span class="rin-wizard-mode-badge">{t.minBadge}</span>
              </span>
              <span class="rin-wizard-mode-desc">{t.minDesc}</span>
            </button>
          </div>

          <div class="rin-wizard-info-note" role="note" data-rin-wizard-minimal-only="true" hidden={true}>
            <Icon icon={Info} size={15} class="rin-wizard-info-icon" />
            <span>
              {t.minimalUrlNoteBefore}
              <code>{t.minimalUrlNoteCode}</code>
              {t.minimalUrlNoteAfter}
            </span>
          </div>

          <div class="rin-wizard-fields">
            <div class="rin-wizard-field" data-rin-wizard-field="siteDomain">
              <label for="rin-wiz-site-domain" class="rin-wizard-label">{t.siteDomainLabel}</label>
              <input id="rin-wiz-site-domain" type="text" class="rin-wizard-input" data-rin-wizard-input="siteDomain" placeholder={DEFAULT_SITE_DOMAIN} autocomplete="off" autocapitalize="off" spellcheck="false" />
              <span class="rin-wizard-hint">{t.siteDomainHint}</span>
            </div>
            <div class="rin-wizard-field">
              <label for="rin-wiz-github-repo" class="rin-wizard-label">{t.repoLabel}</label>
              <input id="rin-wiz-github-repo" type="text" class="rin-wizard-input" data-rin-wizard-input="githubRepo" placeholder="owner/my-rin-blog" autocomplete="off" autocapitalize="off" spellcheck="false" />
              <span class="rin-wizard-hint" data-rin-wizard-repo-status="true">{t.repoHint}</span>
            </div>
          </div>
        </WizardStep>

        <WizardStep step={2} title={t.step2Title} isZh={isZh} markDoneTitle={t.markDoneTitle}>
          <p class="rin-wizard-step-desc">{t.step2Desc}</p>
          <div class="rin-wizard-actions">
            <a href={TEMPLATE_GENERATE_URL} target="_blank" rel="noopener noreferrer" class="rin-wizard-btn is-primary">
              <span>{t.useTemplateBtn}</span>
              <Icon icon={ExternalLink} size={13} />
            </a>
            <button type="button" class="rin-wizard-btn is-ghost" data-rin-wizard-focus-repo="true">
              <span>{t.focusRepoBtn}</span>
            </button>
          </div>
        </WizardStep>

        <WizardStep step={3} title={t.step3Title} isZh={isZh} markDoneTitle={t.markDoneTitle}>
          <div class="rin-wizard-security-note" role="note">
            <Icon icon={ShieldCheck} size={15} class="rin-wizard-security-icon" />
            <span>{t.securityNote}</span>
          </div>
          <div class="rin-wizard-actions">
            <a href={recommendedTokenUrl} target="_blank" rel="noopener noreferrer" class="rin-wizard-btn is-primary" data-rin-wizard-token-link="true">
              <span data-rin-wizard-token-label="true">{t.tokenBtnRec}</span>
              <Icon icon={ExternalLink} size={13} />
            </a>
            <a href={CF_ACCOUNT_ID_URL} target="_blank" rel="noopener noreferrer" class="rin-wizard-btn is-secondary">
              <span>{t.accountIdBtn}</span>
              <Icon icon={ExternalLink} size={13} />
            </a>
          </div>
          <details class="rin-wizard-perms">
            <summary data-rin-wizard-perms-summary="true">{t.permsSummaryRec}</summary>
            <ul class="rin-wizard-perms-list">
              {CF_PERMISSION_DETAILS.map((perm) => (
                <li data-rin-wizard-recommended-only={perm.recommendedOnly ? "true" : undefined}>
                  <code>{perm.key}</code>
                  <span>{isZh ? perm.zh : perm.en}</span>
                </li>
              ))}
            </ul>
          </details>
        </WizardStep>

        <WizardStep step={4} title={t.step4Title} isZh={isZh} markDoneTitle={t.markDoneTitle}>
          <div class="rin-wizard-subblock">
            <div class="rin-wizard-actions">
              <a href="#rin-wiz-github-repo" class="rin-wizard-btn is-primary is-needs-repo" data-rin-wizard-repo-link="secrets" aria-disabled="true">
                <span data-rin-wizard-repo-btn-label="secrets">{t.secretsNeedRepo}</span>
                <Icon icon={ExternalLink} size={13} />
              </a>
            </div>
            <div class="rin-wizard-pills">
              <CopyPill value="CLOUDFLARE_API_TOKEN" copyLabel={t.copyLabel} copiedLabel={t.copiedLabel} isZh={isZh} />
              <CopyPill value="CLOUDFLARE_ACCOUNT_ID" copyLabel={t.copyLabel} copiedLabel={t.copiedLabel} isZh={isZh} />
            </div>
          </div>

          <div class="rin-wizard-subblock is-vars" data-rin-wizard-recommended-only="true">
            <div class="rin-wizard-actions">
              <a href="#rin-wiz-github-repo" class="rin-wizard-btn is-secondary is-needs-repo" data-rin-wizard-repo-link="variables" aria-disabled="true">
                <span data-rin-wizard-repo-btn-label="variables">{t.varsNeedRepo}</span>
                <Icon icon={ExternalLink} size={13} />
              </a>
            </div>
            <div class="rin-wizard-pills">
              <CopyPill label={t.varNameLabel} value="SITE_DOMAIN" copyLabel={t.copyLabel} copiedLabel={t.copiedLabel} isZh={isZh} />
              <CopyPill label={t.varValueLabel} value={DEFAULT_SITE_DOMAIN} valueAttr="siteDomain" copyLabel={t.copyLabel} copiedLabel={t.copiedLabel} isZh={isZh} />
            </div>
          </div>
        </WizardStep>

        <WizardStep step={5} title={t.step5Title} isZh={isZh} markDoneTitle={t.markDoneTitle} isLast={true}>
          <p class="rin-wizard-step-desc" data-rin-wizard-recommended-only="true">{t.step5Desc}</p>
          <p class="rin-wizard-step-desc" data-rin-wizard-minimal-only="true" hidden={true}>
            {t.step5DescMinBefore}
            <code>{t.step5DescMinUrlCode}</code>
            {t.step5DescMinMiddle}
            <code>{t.step5DescMinSetupCode}</code>
            {t.step5DescMinAfter}
          </p>
          <div class="rin-wizard-actions">
            <a href="#rin-wiz-github-repo" class="rin-wizard-btn is-primary is-needs-repo" data-rin-wizard-repo-link="workflow" aria-disabled="true">
              <span data-rin-wizard-repo-btn-label="workflow">{t.workflowNeedRepo}</span>
              <Icon icon={ExternalLink} size={13} />
            </a>
            <a href={defaultSetupUrl} target="_blank" rel="noopener noreferrer" class="rin-wizard-btn is-secondary" data-rin-wizard-setup-link="true" data-rin-wizard-recommended-only="true">
              <span>{t.setupBtn}</span>
              <Icon icon={ExternalLink} size={13} />
            </a>
            <a href={CF_WORKERS_DASH_URL} target="_blank" rel="noopener noreferrer" class="rin-wizard-btn is-secondary" data-rin-wizard-cf-dash-link="true" data-rin-wizard-minimal-only="true" hidden={true}>
              <span>{t.cfWorkersDashBtn}</span>
              <Icon icon={ExternalLink} size={13} />
            </a>
          </div>
          <div class="rin-wizard-setup-preview" data-rin-wizard-recommended-only="true">
            <span class="rin-wizard-setup-label">{t.setupUrlLabel}</span>
            <code class="rin-wizard-setup-url" data-rin-wizard-setup-url="true">{defaultSetupUrl}</code>
          </div>
        </WizardStep>
      </ol>
    </section>
  );
}
