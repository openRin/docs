import { join, resolve } from "node:path";
import { buildStaticSite, devStaticSite, previewStaticSite } from "@openrin/ssg";
import siteConfig from "../ssg.config.ts";

const ROOT = resolve(import.meta.dir, "..");
const [cmd = "build"] = process.argv.slice(2);
const port = Number(process.env.PORT || 4173);

switch (cmd) {
  case "build": {
    const report = await buildStaticSite(siteConfig);
    console.log(
      `Built ${report.pageCount} pages and ${report.assetCount} assets -> ${report.outDir} (${report.durationMs}ms)`,
    );
    break;
  }
  case "dev": {
    const server = await devStaticSite(siteConfig, {
      port,
      watchDirs: [join(ROOT, ".generated-docs"), join(ROOT, "public"), join(ROOT, "ssg.config.ts")],
    });
    console.log(`Dev server listening at ${server.url}`);
    break;
  }
  case "preview": {
    const server = await previewStaticSite(siteConfig.outDir, {
      port,
      base: siteConfig.base,
    });
    console.log(`Preview server listening at ${server.url}`);
    break;
  }
  default:
    console.error(`Unknown command: ${cmd}. Expected build | dev | preview`);
    process.exit(1);
}
