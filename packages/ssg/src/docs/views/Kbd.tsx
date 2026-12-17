/** @jsxImportSource @openrin/jsx */
import { cx } from "@openrin/jsx";
import { Icon } from "@openrin/ui/ssr";
import { Command } from "lucide";

export interface KbdProps {
  keys: string[];
  class?: string;
}

export function Kbd(props: KbdProps) {
  return (
    <span class={cx("rin-kbd-group", props.class)} aria-hidden="true">
      {props.keys.map((k) => {
        const lower = k.toLowerCase();
        return (
          <kbd class="rin-kbd-key">
            {lower === "cmd" || k === "⌘" ? <Icon icon={Command} size={11} /> : k}
          </kbd>
        );
      })}
    </span>
  );
}
