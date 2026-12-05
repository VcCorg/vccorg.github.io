/**
 * Where `keel mcp setup` writes each editor's entry, and the program the editor
 * starts. Hand-copied from keel-agents/core, agentic-cli/src/agentic_cli/context/
 * editors.py (`target_for`, `desktop_install_candidates`) and the desktop app's
 * electron/main.ts (`resolveBackend`), checked Dec 5, 2026.
 *
 * Kept as data, apart from the page's words, so that the nightly build can
 * regenerate this one file from the code instead of a person copying it again.
 */

export interface EditorTarget {
  id: "vscode" | "antigravity";
  name: string;
  /** The user file `keel mcp setup` writes, relative to your home folder. */
  userFile: string;
  /** The file `--workspace` writes, relative to the repository. */
  workspaceFile: string;
  /** The top-level key the entry goes under. */
  key: string;
  note?: string;
}

export const EDITOR_TARGETS: EditorTarget[] = [
  {
    id: "vscode",
    name: "VS Code with GitHub Copilot",
    userFile: ".copilot/mcp-config.json",
    workspaceFile: ".mcp.json",
    key: "mcpServers",
    note: "VS Code reads a repository's .mcp.json only with the setting chat.mcp.workspaceRootConfig.enabled turned on.",
  },
  {
    id: "antigravity",
    name: "Google Antigravity",
    userFile: ".gemini/config/mcp_config.json",
    workspaceFile: ".agents/mcp_config.json",
    key: "mcpServers",
  },
];

/** The engine inside the desktop app: a folder holding a program of the same name. */
export const ENGINE = {
  mac: "/Applications/Keel.app/Contents/Resources/backend/keel-backend/keel-backend",
  windows: "%LOCALAPPDATA%\\Programs\\Keel\\resources\\backend\\keel-backend\\keel-backend.exe",
};
