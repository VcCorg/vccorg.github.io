/**
 * Facts about Keel's command line and editor setup, read from keel-docs.json.
 *
 * That file is written by `keel docs export` in keel-agents/core and carried
 * here by the dashboard nightly in a pull request, so nobody copies these by
 * hand. Pages take their facts from here and keep their own words; the site
 * test fails if a page names a `keel` command or option the file doesn't have.
 */
import docs from "./keel-docs.json" with { type: "json" };

export interface KeelCommand {
  path: string;
  summary: string;
  options: string[];
  arguments: string[];
  feature: string | null;
  on_by_default: boolean;
}

interface ExportedEditor {
  id: string;
  label: string;
  user_file: string;
  workspace_file: string;
  key: string;
  note: string;
  entry: Record<string, unknown>;
}

export interface EditorTarget {
  id: string;
  name: string;
  /** The user file `keel mcp setup` writes, relative to your home folder. */
  userFile: string;
  /** The file `--workspace` writes, relative to the repository. */
  workspaceFile: string;
  /** The top-level key the entry goes under. */
  key: string;
  note?: string;
  /** The entry the setup writes, for the desktop app on macOS. */
  entry: Record<string, unknown>;
}

/** The site's names for each editor; the rest comes from the export. */
const NAMES: Record<string, string> = {
  vscode: "VS Code with GitHub Copilot",
  antigravity: "Google Antigravity",
};

export const COMMANDS: KeelCommand[] = docs.commands as KeelCommand[];

export const EDITOR_TARGETS: EditorTarget[] = (docs.editors as ExportedEditor[]).map((e) => ({
  id: e.id,
  name: NAMES[e.id] ?? e.label,
  userFile: e.user_file,
  workspaceFile: e.workspace_file,
  key: e.key,
  note: e.note || undefined,
  entry: e.entry,
}));

/** The engine inside the desktop app: a folder holding a program of the same name. */
export const ENGINE: { mac: string; windows: string } = docs.engine;
