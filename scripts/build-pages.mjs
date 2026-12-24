import { spawnSync } from "node:child_process";
import { copyFileSync, renameSync, writeFileSync } from "node:fs";

const build = spawnSync("npx", ["vite", "build", "--config", "vite.pages.config.ts"], {
  stdio: "inherit",
});
if (build.status) process.exit(build.status ?? 1);

renameSync("dist-pages/pages.html", "dist-pages/index.html");
copyFileSync("dist-pages/index.html", "dist-pages/404.html");
writeFileSync("dist-pages/.nojekyll", "");
