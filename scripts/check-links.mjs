// Usage: node scripts/check-links.mjs dist   (honours BASE_PATH and SITE_URL like the build)
import fs from "node:fs";
import { checkSite, releasePrefix } from "./site-checks.mjs";

const dist = process.argv[2] || "dist";
const base = process.env.BASE_PATH || "/";
const site = process.env.SITE_URL || "https://keel-agents.github.io";
const downloads = JSON.parse(fs.readFileSync(new URL("../src/data/downloads.json", import.meta.url), "utf8"));
const prefix = releasePrefix(downloads);
const problems = checkSite(dist, { base, site, allowHrefPrefixes: prefix ? [prefix] : [] });
if (problems.length) {
  console.error(`${problems.length} problem(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`links ok (${dist}, base ${base})`);
