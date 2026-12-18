/** @jsxImportSource @openrin/jsx */
import { Icon } from "@openrin/ui/ssr";
import { ExternalLink, ShieldCheck, TriangleAlert } from "lucide";
import {
  CF_ACCOUNT_ID_URL,
  CF_AUTO_PREFILLED_PERMISSION_DETAILS,
  CF_MANUAL_PERMISSION_DETAILS,
  CF_R2_DASH_URL,
} from "../deploy-wizard.ts";
import type { DeployWizardCopy } from "../deploy-wizard-copy.ts";

export interface DeployWizardTokenSectionProps {
  isZh: boolean;
  t: DeployWizardCopy;
  recommendedTokenUrl: string;
}

export function DeployWizardTokenSection(props: DeployWizardTokenSectionProps) {
  const { isZh, t, recommendedTokenUrl } = props;

  return (
    <>
      <div class="rin-wizard-security-note" role="note">
        <Icon icon={ShieldCheck} size={15} class="rin-wizard-security-icon" />
        <span>{t.securityNote}</span>
      </div>

      <div class="rin-wizard-actions">
        <a
          href={recommendedTokenUrl}
          target="_blank"
          rel="noopener noreferrer"
          class="rin-wizard-btn is-primary"
          data-rin-wizard-token-link="true"
        >
          <span data-rin-wizard-token-label="true">{t.tokenBtnRec}</span>
          <Icon icon={ExternalLink} size={13} />
        </a>
        <a
          href={CF_ACCOUNT_ID_URL}
          target="_blank"
          rel="noopener noreferrer"
          class="rin-wizard-btn is-secondary"
        >
          <span>{t.accountIdBtn}</span>
          <Icon icon={ExternalLink} size={13} />
        </a>
      </div>

      <div
        class="rin-wizard-manual-note"
        role="note"
        data-rin-wizard-recommended-only="true"
        data-rin-wizard-manual-notice="true"
      >
        <div class="rin-wizard-manual-head">
          <Icon icon={TriangleAlert} size={15} class="rin-wizard-manual-icon" />
          <strong>{t.manualNoticeTitle}</strong>
        </div>
        <ul class="rin-wizard-manual-list">
          <li>
            <strong>{t.manualNoticeRulesLead}</strong>
            {t.manualNoticeRulesBefore}
            <code>{t.manualNoticeRulesItem1}</code>
            {t.manualNoticeRulesJoin}
            <code>{t.manualNoticeRulesItem2}</code>
            {t.manualNoticeRulesAfter}
          </li>
          <li>
            <strong>{t.manualNoticeR2Lead}</strong>
            {t.manualNoticeR2Before}
            <code>{t.manualNoticeR2Perm}</code>
            {t.manualNoticeR2Mid1}
            <a
              href={CF_R2_DASH_URL}
              target="_blank"
              rel="noopener noreferrer"
              class="rin-wizard-manual-link"
            >
              <span>{t.manualNoticeR2Link}</span>
              <Icon icon={ExternalLink} size={11} />
            </a>
            {t.manualNoticeR2Mid2}
            <code>{t.manualNoticeR2Path}</code>
            {t.manualNoticeR2After}
          </li>
          <li>
            <strong>{t.manualNoticeAutoLead}</strong>
            {t.manualNoticeAutoBefore}
            <code>{t.manualNoticeAutoSiteDomain}</code>
            {t.manualNoticeAutoMid}
            <code>{t.manualNoticeAutoSiteBucket}</code>
            {t.manualNoticeAutoAfter}
          </li>
        </ul>
      </div>

      <details class="rin-wizard-perms">
        <summary data-rin-wizard-perms-summary="true">{t.permsSummaryRec}</summary>
        <ul class="rin-wizard-perms-list">
          {CF_AUTO_PREFILLED_PERMISSION_DETAILS.map((perm) => (
            <li data-rin-wizard-recommended-only={perm.recommendedOnly ? "true" : undefined}>
              <code>{perm.key}</code>
              <span class="rin-wizard-perm-label">{isZh ? perm.zh : perm.en}</span>
              {perm.verifyOnForm ? (
                <span class="rin-wizard-perm-tag is-verify">{t.verifyR2Badge}</span>
              ) : null}
            </li>
          ))}
        </ul>
        <div class="rin-wizard-perms-manual" data-rin-wizard-recommended-only="true">
          <p class="rin-wizard-perms-manual-heading">{t.manualPermsHeading}</p>
          <ul class="rin-wizard-perms-list is-manual">
            {CF_MANUAL_PERMISSION_DETAILS.map((perm) => (
              <li>
                <span class="rin-wizard-perm-tag is-manual">{t.manualBadge}</span>
                <span class="rin-wizard-perm-label">{isZh ? perm.zh : perm.en}</span>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </>
  );
}
