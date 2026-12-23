// Pure utility functions — no vscode dependency, fully testable.

import * as os from 'os';
import * as path from 'path';
import * as fs from 'fs';
import { execFileSync } from 'child_process';

const IS_WIN = process.platform === 'win32';

/**
 * Cross-platform home directory.
 */
export function homeDir(): string {
  return os.homedir();
}

/**
 * Cross-platform binary lookup (like `which` on Unix, `where` on Windows).
 * Returns the resolved path or null.
 */
export function whichBinary(name: string): string | null {
  const cmd = IS_WIN ? 'where' : 'which';
  try {
    const result = execFileSync(cmd, [name], { encoding: 'utf-8', timeout: 3000 }) as string;
    // `where` on Windows may return multiple lines; take the first
    const resolved = result.trim().split(/\r?\n/)[0]?.trim() ?? '';
    if (resolved && fs.existsSync(resolved)) {
      return resolved;
    }
  } catch {
    // not in PATH
  }
  return null;
}

/**
 * Build platform-aware candidate paths for a binary.
 * On Unix: ~/.local/bin, /usr/local/bin, /opt/homebrew/bin, /usr/bin
 * On Windows: %LOCALAPPDATA%\Programs, %APPDATA%\Python\Scripts, %LOCALAPPDATA%\pipx\venvs
 */
export function binaryCandidates(binaryName: string): string[] {
  const home = homeDir();

  if (IS_WIN) {
    const localAppData = process.env['LOCALAPPDATA'] || path.join(home, 'AppData', 'Local');
    const appData = process.env['APPDATA'] || path.join(home, 'AppData', 'Roaming');
    const exeName = binaryName.endsWith('.exe') ? binaryName : binaryName + '.exe';
    return [
      path.join(localAppData, 'Programs', 'Python', 'Scripts', exeName),
      path.join(appData, 'Python', 'Scripts', exeName),
      path.join(home, '.local', 'bin', exeName),
      path.join(localAppData, 'pipx', 'venvs', binaryName, 'Scripts', exeName),
    ];
  }

  return [
    path.join(home, '.local', 'bin', binaryName),   // pipx (macOS/Linux)
    '/usr/local/bin/' + binaryName,
    '/opt/homebrew/bin/' + binaryName,               // macOS Homebrew
    '/usr/bin/' + binaryName,
  ];
}

/**
 * Remove ANSI escape sequences from text.
 */
export function stripAnsi(text: string): string {
  return text.replace(
    // eslint-disable-next-line no-control-regex
    /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g,
    ''
  );
}

/**
 * Language IDs this extension handles.
 */
const RATTLE_LANG_IDS: ReadonlySet<string> = new Set(['rattle', 'antt']);

/**
 * Check if a VS Code languageId belongs to Rattle (.rt or .antt).
 */
export function isRattleLang(languageId: string): boolean {
  return RATTLE_LANG_IDS.has(languageId);
}

/**
 * Derive a safe output binary name from a .rt or .antt file path.
 */
export function sanitizeOutputName(filePath: string): string {
  const base = path.basename(filePath);
  const match = base.match(/^(.+)\.(rt|antt)$/);
  const stem = match?.[1] ?? base;
  return stem.replace(/[^a-zA-Z0-9_-]/g, '_') || 'output';
}

/**
 * Filter and validate build flags from user settings.
 */
export function validateBuildFlags(raw: unknown[]): string[] {
  return raw.filter(
    (f): f is string => typeof f === 'string' && f.length > 0 && !f.includes('\0')
  );
}

/**
 * Returns true if the line is a Rattle main function declaration.
 */
export function isMainFn(lineText: string): boolean {
  return /^\s*fn\s+main\s*\(/.test(lineText);
}

/**
 * Locate the rattle-fmt binary (cross-platform).
 * fmtPathSetting: value of the rattle-mac.fmtPath user setting (may be empty).
 * Returns the absolute path or null if not found.
 */
export function detectFmtBinary(fmtPathSetting: string): string | null {
  if (fmtPathSetting && fs.existsSync(fmtPathSetting)) {
    return fmtPathSetting;
  }

  for (const p of binaryCandidates('rattle-fmt')) {
    if (fs.existsSync(p)) { return p; }
  }

  return whichBinary('rattle-fmt');
}

/**
 * Map compiler severity to a normalized severity string.
 */
export function mapSeverity(s: string): 'error' | 'warning' | 'info' {
  switch (s) {
    case 'error': return 'error';
    case 'warning': return 'warning';
    default: return 'info';
  }
}
