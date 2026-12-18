import {
  CF_MANUAL_PERMISSION_DETAILS,
  MINIMAL_CF_PERMISSIONS,
  RECOMMENDED_CF_PERMISSIONS,
} from "./deploy-wizard.ts";

export interface DeployWizardCopy {
  heading: string;
  subtitle: string;
  progressZero: string;
  resetTitle: string;
  resetLabel: string;
  markDoneTitle: string;
  copyLabel: string;
  copiedLabel: string;
  step1Title: string;
  modeGroupLabel: string;
  recName: string;
  recBadge: string;
  recDesc: string;
  minName: string;
  minBadge: string;
  minDesc: string;
  siteDomainLabel: string;
  siteDomainHint: string;
  minimalUrlNoteBefore: string;
  minimalUrlNoteCode: string;
  minimalUrlNoteAfter: string;
  repoLabel: string;
  repoHint: string;
  step2Title: string;
  step2Desc: string;
  useTemplateBtn: string;
  focusRepoBtn: string;
  step3Title: string;
  securityNote: string;
  tokenBtnRec: string;
  accountIdBtn: string;
  permsSummaryRec: string;
  verifyR2Badge: string;
  manualPermsHeading: string;
  manualBadge: string;
  manualNoticeTitle: string;
  manualNoticeRulesLead: string;
  manualNoticeRulesBefore: string;
  manualNoticeRulesItem1: string;
  manualNoticeRulesJoin: string;
  manualNoticeRulesItem2: string;
  manualNoticeRulesAfter: string;
  manualNoticeR2Lead: string;
  manualNoticeR2Before: string;
  manualNoticeR2Perm: string;
  manualNoticeR2Mid1: string;
  manualNoticeR2Link: string;
  manualNoticeR2Mid2: string;
  manualNoticeR2Path: string;
  manualNoticeR2After: string;
  manualNoticeAutoLead: string;
  manualNoticeAutoBefore: string;
  manualNoticeAutoSiteDomain: string;
  manualNoticeAutoMid: string;
  manualNoticeAutoSiteBucket: string;
  manualNoticeAutoAfter: string;
  step4Title: string;
  secretsNeedRepo: string;
  varsNeedRepo: string;
  varNameLabel: string;
  varValueLabel: string;
  step5Title: string;
  step5Desc: string;
  step5DescMinBefore: string;
  step5DescMinUrlCode: string;
  step5DescMinMiddle: string;
  step5DescMinSetupCode: string;
  step5DescMinAfter: string;
  workflowNeedRepo: string;
  setupBtn: string;
  cfWorkersDashBtn: string;
  setupUrlLabel: string;
}

export function getDeployWizardCopy(isZh: boolean): DeployWizardCopy {
  const recCount = RECOMMENDED_CF_PERMISSIONS.length;
  const minCount = MINIMAL_CF_PERMISSIONS.length;
  const manualCount = CF_MANUAL_PERMISSION_DETAILS.length;
  void minCount;

  if (isZh) {
    return {
      heading: "快速部署向导",
      subtitle: "5 步直达零踩坑上线 · 你的域名与仓库仅保存在本地浏览器",
      progressZero: "0 / 5 已完成",
      resetTitle: "重置向导进度",
      resetLabel: "重置",
      markDoneTitle: "点击标记完成",
      copyLabel: "复制",
      copiedLabel: "已复制",
      step1Title: "选择部署方案 & 填写基础信息",
      modeGroupLabel: "部署方案",
      recName: "推荐配置",
      recBadge: "推荐",
      recDesc: "自定义域名 + R2 静态页面加速，静态站级速度与近零 D1 读取",
      minName: "最小化部署",
      minBadge: "免域名",
      minDesc: "仅 Worker + D1 + Queue，使用免费 *.workers.dev 立即上线",
      siteDomainLabel: "站点域名 (SITE_DOMAIN)",
      siteDomainHint: "支持粘贴完整 https:// 链接，自动提取主机名并同步全站文档",
      minimalUrlNoteBefore: "首次部署时，Cloudflare 会为你的账号自动分配唯一的 ",
      minimalUrlNoteCode: "https://<worker>.<your-subdomain>.workers.dev",
      minimalUrlNoteAfter: " 地址，无需提前猜测或填写。",
      repoLabel: "你的 GitHub 仓库",
      repoHint: "建好仓库后随时可填，支持粘贴完整 GitHub 仓库链接",
      step2Title: "从官方模板一键创建仓库",
      step2Desc: "点击下方按钮直达模板创建页，填入仓库名并创建，完成后把 owner/repo 填回第 1 步。",
      useTemplateBtn: "使用 openRin/rin-template 创建仓库",
      focusRepoBtn: "建好了，填入仓库名 ↑",
      step3Title: "一键生成预填权限的 Cloudflare API Token",
      securityNote: "Token 仅在 Cloudflare 生成并直接填入你的 GitHub 仓库，切勿粘贴到文档站。",
      tokenBtnRec: `一键生成 API Token（推荐 ${recCount} 项预填）`,
      accountIdBtn: "查看 Cloudflare Account ID",
      permsSummaryRec: `查看 ${recCount} 项自动预填权限（另有 ${manualCount} 项需手动添加）`,
      verifyR2Badge: "需先启用 R2",
      manualPermsHeading: `以下 ${manualCount} 项需在 Cloudflare 表单中手动添加（快捷链接暂不支持自动预填）：`,
      manualBadge: "手动添加",
      manualNoticeTitle: "推荐配置 · 点击 Create Token 前请核对",
      manualNoticeRulesLead: "手动补加 2 项区域规则权限：",
      manualNoticeRulesBefore: "Cloudflare 快捷链接无法自动预填 ",
      manualNoticeRulesItem1: "区域 · 缓存规则 (Cache Rules) · 编辑",
      manualNoticeRulesJoin: " 与 ",
      manualNoticeRulesItem2: "区域 · 转换规则 (Transform Rules) · 编辑",
      manualNoticeRulesAfter: "，请在表单中手动点击添加后再生成 Token。",
      manualNoticeR2Lead: "若表单未出现 R2 权限：",
      manualNoticeR2Before: "若列表中没有 ",
      manualNoticeR2Perm: "账户 · Workers R2 存储 · 编辑",
      manualNoticeR2Mid1: "，请先前往 ",
      manualNoticeR2Link: "Cloudflare 控制台 → R2",
      manualNoticeR2Mid2: " 一键免费启用（每月 10 GB 免费额度），再在表单手动添加 ",
      manualNoticeR2Path: "Account → Workers R2 Storage → Edit",
      manualNoticeR2After: "。",
      manualNoticeAutoLead: "无需手动创建 R2 存储桶或绑定 Worker：",
      manualNoticeAutoBefore: "配置好 ",
      manualNoticeAutoSiteDomain: "SITE_DOMAIN",
      manualNoticeAutoMid: " 且 Token 具备 R2 权限后，GitHub Actions 部署时会自动创建 R2 存储桶、写入 ",
      manualNoticeAutoSiteBucket: "SITE_BUCKET",
      manualNoticeAutoAfter: " 绑定、挂载自定义域名并配置区域规则。",
      step4Title: "一键直达仓库配置 Secrets & Variables",
      secretsNeedRepo: "先在第 1 步填写仓库，直达 Actions Secrets",
      varsNeedRepo: "先在第 1 步填写仓库，直达 Actions Variables",
      varNameLabel: "变量名",
      varValueLabel: "值",
      step5Title: "一键触发首次部署 & 进入站点初始化",
      step5Desc:
        "在工作流页点击 Run workflow，等待约 30 秒自动完成建库、迁移与上线，随后打开初始化向导创建管理员。",
      step5DescMinBefore: "部署完成后，在 GitHub Actions 日志底部查看分配的 ",
      step5DescMinUrlCode: "https://<worker>.<subdomain>.workers.dev",
      step5DescMinMiddle: " 地址，访问 ",
      step5DescMinSetupCode: "<该地址>/admin/setup",
      step5DescMinAfter: " 完成初始化。",
      workflowNeedRepo: "先在第 1 步填写仓库，直达 deploy.yml",
      setupBtn: "打开站点初始化向导",
      cfWorkersDashBtn: "Cloudflare Workers & Pages 控制台",
      setupUrlLabel: "初始化地址",
    };
  }

  return {
    heading: "Guided Setup Wizard",
    subtitle: "Launch in 5 guided steps · Your domain and repo stay strictly local in your browser",
    progressZero: "0 / 5 done",
    resetTitle: "Reset wizard progress",
    resetLabel: "Reset",
    markDoneTitle: "Click to mark done",
    copyLabel: "Copy",
    copiedLabel: "Copied",
    step1Title: "Choose Plan & Basic Details",
    modeGroupLabel: "Deployment mode",
    recName: "Recommended",
    recBadge: "Best",
    recDesc: "Custom domain + R2 Static Page Cache for static-site speed",
    minName: "Minimal",
    minBadge: "No Domain",
    minDesc: "Worker + D1 + Queue only, live on free *.workers.dev",
    siteDomainLabel: "Site Domain (SITE_DOMAIN)",
    siteDomainHint: "Paste a full https:// URL — host is extracted and synced across docs",
    minimalUrlNoteBefore: "On your first deploy, Cloudflare automatically assigns a unique ",
    minimalUrlNoteCode: "https://<worker>.<your-subdomain>.workers.dev",
    minimalUrlNoteAfter: " URL for your account — no need to guess it beforehand.",
    repoLabel: "Your GitHub Repository",
    repoHint: "Fill anytime after Step 2; full GitHub URLs normalize automatically",
    step2Title: "Create Repository from Official Template",
    step2Desc:
      "Open GitHub's template generator, pick a repo name, create it, then paste owner/repo into Step 1.",
    useTemplateBtn: "Use openRin/rin-template",
    focusRepoBtn: "Created — enter repo ↑",
    step3Title: "Create Pre-filled Cloudflare API Token",
    securityNote:
      "Generate the token on Cloudflare and paste it directly into GitHub — never into this docs site.",
    tokenBtnRec: `Create Pre-filled Token (Recommended · ${recCount} pre-filled)`,
    accountIdBtn: "Find Account ID",
    permsSummaryRec: `View ${recCount} pre-filled permissions (+ ${manualCount} manual)`,
    verifyR2Badge: "Requires R2",
    manualPermsHeading: `Add these ${manualCount} permissions manually in Cloudflare's form (shortcut URLs cannot pre-fill them):`,
    manualBadge: "Manual",
    manualNoticeTitle: "Recommended mode · Check before clicking Create Token",
    manualNoticeRulesLead: "Add 2 Zone Rule permissions manually: ",
    manualNoticeRulesBefore: "Cloudflare's shortcut URL cannot auto-prefill ",
    manualNoticeRulesItem1: "Zone · Cache Rules · Edit",
    manualNoticeRulesJoin: " or ",
    manualNoticeRulesItem2: "Zone · Transform Rules · Edit",
    manualNoticeRulesAfter: " — add both manually in the token form before clicking Create Token.",
    manualNoticeR2Lead: "If R2 is missing from the form: ",
    manualNoticeR2Before: "If ",
    manualNoticeR2Perm: "Account · Workers R2 Storage · Edit",
    manualNoticeR2Mid1: " does not appear, activate R2 once in ",
    manualNoticeR2Link: "Cloudflare Dashboard → R2",
    manualNoticeR2Mid2: " (free 10 GB/month tier), then manually add ",
    manualNoticeR2Path: "Account → Workers R2 Storage → Edit",
    manualNoticeR2After: ".",
    manualNoticeAutoLead: "No manual R2 bucket or Worker binding needed: ",
    manualNoticeAutoBefore: "You do not need to create an R2 bucket or attach Worker bindings — once ",
    manualNoticeAutoSiteDomain: "SITE_DOMAIN",
    manualNoticeAutoMid: " is set and the token has R2 permission, GitHub Actions automatically creates the R2 bucket, binds ",
    manualNoticeAutoSiteBucket: "SITE_BUCKET",
    manualNoticeAutoAfter: ", attaches your custom domain, and configures Zone rules during deployment.",
    step4Title: "Configure Repo Secrets & Variables",
    secretsNeedRepo: "Fill repo in Step 1 to open Actions Secrets",
    varsNeedRepo: "Fill repo in Step 1 to open Actions Variables",
    varNameLabel: "Name",
    varValueLabel: "Value",
    step5Title: "Run First Deploy & Open Setup",
    step5Desc:
      "Click Run workflow and wait ~30s for automatic provisioning and migration, then open Admin Setup.",
    step5DescMinBefore:
      "After deployment completes, check the bottom of the GitHub Actions log for your assigned ",
    step5DescMinUrlCode: "https://<worker>.<subdomain>.workers.dev",
    step5DescMinMiddle: " URL, then open ",
    step5DescMinSetupCode: "<that-url>/admin/setup",
    step5DescMinAfter: " to finish initialization.",
    workflowNeedRepo: "Fill repo in Step 1 to open deploy.yml",
    setupBtn: "Open Admin Setup",
    cfWorkersDashBtn: "Cloudflare Workers & Pages Dashboard",
    setupUrlLabel: "Setup URL",
  };
}
