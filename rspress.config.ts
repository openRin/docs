import { readFileSync } from "node:fs";
import * as path from "node:path";
import { defineConfig } from "rspress/config";

const manifest = JSON.parse(
  readFileSync(path.join(__dirname, "versions.json"), "utf8"),
) as {
  defaultVersion: string;
  versions: Array<{ version: string }>;
};

export default defineConfig({
  root: path.join(__dirname, ".generated-docs"),
  base: process.env.DOCS_BASE || "/",
  lang: "zh",
  title: "Rin",
  description: "基于 Cloudflare Workers + D1 的开源模块化边缘博客系统",
  icon: "/rin-icon.png",
  multiVersion: {
    default: manifest.defaultVersion,
    versions: manifest.versions.map((v) => v.version),
  },
  locales: [
    {
      lang: "en",
      label: "English",
      title: "Rin",
      description: "An edge-first, modular open-source blogging platform on Cloudflare Workers + D1",
    },
    {
      lang: "zh",
      label: "简体中文",
      title: "Rin",
      description: "基于 Cloudflare Workers + D1 的开源模块化边缘博客系统",
    },
  ],
  themeConfig: {
    socialLinks: [
      { icon: "github", mode: "link", content: "https://github.com/openRin/Rin" },
    ],
    locales: [
      {
        lang: "en",
        label: "English",
        outlineTitle: "ON THIS PAGE",
      },
      {
        lang: "zh",
        label: "简体中文",
        outlineTitle: "大纲",
      },
    ],
  },
});
