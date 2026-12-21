// Pure utility functions — no vscode dependency, fully testable.

import * as path from 'path';
import * as fs from 'fs';
import { execFileSync } from 'child_process';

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
 * Locate the rattle-fmt binary.
 * fmtPathSetting: value of the rattle-mac.fmtPath user setting (may be empty).
 * Returns the absolute path or null if not found.
 */
export function detectFmtBinary(fmtPathSetting: string): string | null {
  if (fmtPathSetting && fs.existsSync(fmtPathSetting)) {
    return fmtPathSetting;
  }

  const home = process.env['HOME'] || '';
  const candidates = [
    path.join(home, '.local', 'bin', 'rattle-fmt'),  // pipx (macOS/Linux)
    '/usr/local/bin/rattle-fmt',
    '/opt/homebrew/bin/rattle-fmt',
    '/usr/bin/rattle-fmt',
  ];
  for (const p of candidates) {
    if (p && fs.existsSync(p)) { return p; }
  }

  try {
    const result = execFileSync('which', ['rattle-fmt'], { encoding: 'utf-8', timeout: 3000 }) as string;
    const resolved = result.trim();
    if (resolved && fs.existsSync(resolved)) { return resolved; }
  } catch {
    // not in PATH
  }

  return null;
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
