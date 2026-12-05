// Checks over a built site. Pure functions plus a file walk; used by the CLI
// (`npm run check:links`) and by the tests.
import fs from "node:fs";
import path from "node:path";

export function htmlFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...htmlFiles(p));
    else if (p.endsWith(".html")) out.push(p);
  }
  return out;
}

/** Every href/src/action value in a page. */
export function references(html) {
  const refs = [];
  const re = /\s(href|src|action)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(html))) refs.push({ attr: m[1], value: m[2] });
  return refs;
}

export function ids(html) {
  return new Set([...html.matchAll(/\sid\s*=\s*"([^"]+)"/g)].map((m) => m[1]));
}

/**
 * Resolve an internal URL path to a file in `dist`, honouring the base path.
 * Returns null when the path is outside the base (which on GitHub Pages is a 404).
 */
export function fileFor(dist, base, urlPath) {
  const b = base.endsWith("/") ? base : `${base}/`;
  if (!(urlPath === b.slice(0, -1) || urlPath.startsWith(b))) return null;
  let rel = decodeURIComponent(urlPath.slice(b.length));
  if (rel === "" || rel.endsWith("/")) rel += "index.html";
  const direct = path.join(dist, rel);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  const asDir = path.join(dist, rel, "index.html");
  return fs.existsSync(asDir) ? asDir : null;
}

/**
 * Problems with a built site: internal links that would 404 on the host, in-page
 * anchors with no target, and resources loaded from anywhere but this site.
 * `allowHrefPrefixes` lets links (never resources) point at the installers'
 * release; see src/data/downloads.ts.
 */
export function checkSite(dist, { base = "/", site = "", allowHrefPrefixes = [] } = {}) {
  const problems = [];
  const origin = site ? new URL(site).origin : "";
  for (const file of htmlFiles(dist)) {
    const html = fs.readFileSync(file, "utf8");
    const page = path.relative(dist, file);
    const pageIds = ids(html);
    for (const { attr, value } of references(html)) {
      if (attr === "action") continue;                    // the form endpoint is external by design
      if (/^(mailto:|tel:)/.test(value)) continue;
      if (value.startsWith("#")) {
        if (value.length > 1 && !pageIds.has(value.slice(1))) problems.push(`${page}: anchor ${value} has no target`);
        continue;
      }
      if (/^https?:\/\//.test(value)) {
        // Only this site's own canonical/og URLs may be absolute, plus links to the
        // installers in this repository's own release; nothing third-party.
        const allowed = (origin && value.startsWith(origin)) ||
          (attr === "href" && allowHrefPrefixes.some((p) => value.startsWith(p)));
        if (!allowed || attr === "src") problems.push(`${page}: external ${attr} ${value}`);
        continue;
      }
      if (value.startsWith("//")) { problems.push(`${page}: protocol-relative ${value}`); continue; }
      const [urlPath, hash] = value.split("#");
      const target = fileFor(dist, base, urlPath);
      if (!target) { problems.push(`${page}: ${attr} ${value} does not resolve under base ${base}`); continue; }
      if (hash && target.endsWith(".html") && !ids(fs.readFileSync(target, "utf8")).has(hash)) {
        problems.push(`${page}: ${value} points at a missing anchor`);
      }
    }
  }
  return problems;
}

/** The link prefix the installers live under, from the site's downloads.json. */
export function releasePrefix(downloads) {
  return downloads?.tag && downloads?.repository
    ? `https://github.com/${downloads.repository}/releases/download/`
    : null;
}

/**
 * Names of `keel` commands written in code on a page that the exported command
 * reference doesn't have. A command is `keel` or the engine's `keel-backend cli`
 * followed by words; the longest run of words that is a command path is the
 * command, later words are its arguments, and every `-x` or `--name` after it
 * must be one of its options. Group names alone (`keel context`) pass when some
 * command lives under them.
 *
 * `groupNames` are every top-level group Keel has. The reference only carries
 * the groups the site documents (src/data/keel-docs-groups.json), so another
 * group may be named on its own, but naming anything under it asks for that
 * group to be added to the scope first.
 */
export function unknownCommands(html, commands, groupNames = []) {
  const allGroups = new Set(groupNames);
  const paths = new Map(commands.map((c) => [c.path, new Set(c.options)]));
  const groups = new Set(commands.flatMap((c) => {
    const w = c.path.split(" ");
    return w.slice(1).map((_, i) => w.slice(0, i + 1).join(" "));
  }));
  const decode = (t) => t.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  const problems = [];
  for (const m of html.matchAll(/<code[^>]*>([\s\S]*?)<\/code>/g)) {
    for (const line of decode(m[1]).split("\n")) {
      for (const hit of line.matchAll(/(?:^|[\s"'(&/\\])(?:keel|keel-backend(?:\.exe)?"?\s+cli)\s+([^|;&]*)/g)) {
        const words = hit[1].trim().split(/\s+/).filter(Boolean);
        if (!words.length || !/^[a-z][\w-]*$/.test(words[0])) continue;
        let n = 0;
        for (let i = 1; i <= words.length; i++) {
          const p = words.slice(0, i).join(" ");
          if (paths.has(p) || groups.has(p)) n = i;
          if (!/^[a-z][\w-]*$/.test(words[i] ?? "")) break;
        }
        const path = words.slice(0, n).join(" ");
        if (!n) {
          if (!allGroups.has(words[0])) problems.push(`keel ${words[0]}`);
          else if (words.length > 1) problems.push(`keel ${words.slice(0, 2).join(" ")} (add ${words[0]} to keel-docs-groups.json)`);
          continue;
        }
        const opts = paths.get(path);
        if (!opts) continue; // a group named on its own
        for (const w of words.slice(n)) {
          const flag = w.split("=")[0];
          if (/^--?[a-zA-Z]/.test(flag) && !opts.has(flag)) problems.push(`keel ${path} ${flag}`);
        }
      }
    }
  }
  return problems;
}
