/**
 * The help and install docs: page order for the sidebar, and the release each
 * planned item is promised for.
 *
 * Same rule as `integrations.ts` and `releases.ts`: a step is described as
 * working only if someone could do it with Keel today. Anything still being
 * built is shown with the `planned` badge and names the release it is planned
 * for. Facts come from the keelyard repository; each page's frontmatter names
 * the files it was checked against.
 */
export interface DocPage {
  slug: string;
  title: string;
  summary: string;
}

/** The release the planned items in these pages are promised for. */
export const NEXT_RELEASE = "beta-1";

export const DOCS: DocPage[] = [
  { slug: "", title: "Overview", summary: "What Keel is, what the first release contains, and where to start." },
  { slug: "install", title: "Install", summary: "Prerequisites and installing the desktop app on macOS and Windows." },
  { slug: "editors", title: "Connect your editor", summary: "VS Code with Copilot and Google Antigravity, through Keel's context server." },
  { slug: "getting-started", title: "Getting started", summary: "From a task to a confirmed brief to an agent working in your editor." },
  { slug: "read-record", title: "The read record", summary: "What Keel records about each read, where it lives, and how to see it." },
  { slug: "architecture", title: "Architecture", summary: "How the pieces fit: the engine, the recording seam, the ledger and the editors." },
  { slug: "troubleshooting", title: "Troubleshooting", summary: "Fixes for the problems people meet first." },
  { slug: "faq", title: "FAQ", summary: "Short answers to the common questions." },
];
