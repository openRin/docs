/** @jsxImportSource @openrin/jsx */
import { InlineScript } from "@openrin/jsx";
import { Icon, Row, Text } from "@openrin/ui/ssr";
import { Check, RotateCcw, SlidersHorizontal, X } from "lucide";
import { serializeVarsClientConfig, VARS_INIT_SCRIPT } from "../client-vars.ts";
import type { DocsVariablesConfig } from "../types.ts";

export interface VarsDialogProps {
  variables: DocsVariablesConfig;
  isZh: boolean;
}

export function VarsDialog(props: VarsDialogProps) {
  const { variables, isZh } = props;
  const title = variables.title ?? (isZh ? "自定义站点变量" : "Customize Site Variables");
  const description =
    variables.description ??
    (isZh
      ? "输入你的真实域名与 Worker 名称后，正文、代码块与复制命令将实时替换，仅保存在当前浏览器。"
      : "Enter your real domains and Worker name once. Docs, code snippets, and copy actions update live and stay local in your browser.");
  const resetLabel = variables.resetLabel ?? (isZh ? "恢复默认" : "Reset to defaults");
  const saveLabel = variables.saveLabel ?? (isZh ? "完成" : "Done");
  const configJson = serializeVarsClientConfig(variables, isZh);

  return (
    <>
      <div
        class="rin-vars-backdrop"
        data-rin-vars-modal="true"
        data-rin-vars-config={configJson}
        hidden={true}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rin-vars-dialog-title"
      >
        <div class="rin-vars-dialog">
          <div class="rin-vars-head">
            <Row gap={2} align="center" justify="between">
              <Row gap={2} align="center">
                <span class="rin-vars-head-icon" aria-hidden="true">
                  <Icon icon={SlidersHorizontal} size={15} />
                </span>
                <h2 id="rin-vars-dialog-title" class="rin-vars-title">
                  {title}
                </h2>
              </Row>
              <button
                type="button"
                class="rin-icon-btn"
                data-rin-vars-close="true"
                aria-label={isZh ? "关闭配置弹窗" : "Close variable customizer"}
              >
                <Icon icon={X} size={16} />
              </button>
            </Row>
            <Text as="p" size="sm" tone="muted" class="rin-vars-desc">
              {description}
            </Text>
          </div>

          <form class="rin-vars-form" data-rin-vars-form="true" novalidate={true}>
            <div class="rin-vars-body">
              {variables.fields.map((field) => {
                const inputId = `rin-var-field-${field.key}`;
                return (
                  <div class="rin-vars-field">
                    <div class="rin-vars-field-head">
                      <label for={inputId} class="rin-vars-label">
                        {field.label}
                      </label>
                      <code class="rin-vars-default">{field.defaultValue}</code>
                    </div>
                    <input
                      id={inputId}
                      type="text"
                      class="rin-vars-input"
                      data-rin-vars-input={field.key}
                      placeholder={field.placeholder ?? field.defaultValue}
                      autocomplete="off"
                      autocapitalize="off"
                      spellcheck="false"
                    />
                    {field.hint ? <p class="rin-vars-hint">{field.hint}</p> : null}
                  </div>
                );
              })}
            </div>

            <Row justify="between" align="center" class="rin-vars-foot">
              <button
                type="button"
                class="rin-vars-reset-btn"
                data-rin-vars-reset="true"
                disabled={true}
              >
                <Icon icon={RotateCcw} size={14} />
                <span>{resetLabel}</span>
              </button>
              <button type="submit" class="rin-vars-done-btn" data-rin-vars-save="true">
                <Icon icon={Check} size={14} />
                <span>{saveLabel}</span>
              </button>
            </Row>
          </form>
        </div>
      </div>

      <InlineScript code={VARS_INIT_SCRIPT} />
    </>
  );
}
