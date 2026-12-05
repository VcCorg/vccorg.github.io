/**
 * Where testers download Keel, from downloads.json.
 *
 * A version tag's desktop build in keel-agents/dashboard puts its installers in
 * a draft release on this repository and opens a pull request that fills in
 * downloads.json. Publish that release before merging, or the links 404. Until
 * a release is merged, the file is empty and the pages say installers aren't
 * out yet. Don't edit it by hand.
 *
 * The release is public: anyone with a link can download.
 */
import raw from "./downloads.json" with { type: "json" };

export interface Installer {
  platform: "mac-arm64" | "mac-x64" | "windows";
  label: string;
  file: string;
  bytes: number;
  url: string;
}

export interface Downloads {
  tag: string | null;
  repository: string | null;
  installers: Installer[];
}

export const DOWNLOADS: Downloads = raw as Downloads;

/** The only links to installers the site may carry: this release's files. */
export function releasePrefix(d: Downloads = DOWNLOADS): string | null {
  return d.tag && d.repository ? `https://github.com/${d.repository}/releases/download/` : null;
}

export const megabytes = (bytes: number) => `${Math.round(bytes / 1_000_000)} MB`;
