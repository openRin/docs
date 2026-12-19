import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { withBase } from "../core/paths.ts";

const LIGHTBOX_ENTRY_PATH = resolve(dirname(fileURLToPath(import.meta.url)), "lightbox-entry.ts");

export interface BuiltClientAsset {
  path: string;
  href: string;
  content: string;
}

export async function buildDocsLightboxAsset(base: string): Promise<BuiltClientAsset> {
  const result = await Bun.build({
    entrypoints: [LIGHTBOX_ENTRY_PATH],
    target: "browser",
    format: "esm",
    minify: true,
  });

  if (!result.success || result.outputs.length === 0) {
    const messages = result.logs.map((l) => l.message).join("\n");
    throw new Error(`Failed to build docs lightbox bundle:\n${messages}`);
  }

  const content = await result.outputs[0]!.text();
  const hash = createHash("sha256").update(content).digest("hex").slice(0, 8);
  const relPath = `assets/lightbox.${hash}.js`;
  return {
    path: relPath,
    href: withBase(base, relPath),
    content,
  };
}
