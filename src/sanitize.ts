// Pure utility functions — no vscode dependency, fully testable.

import * as path from 'path';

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
 * Derive a safe output binary name from a .rt file path.
 */
export function sanitizeOutputName(filePath: string): string {
  return path.basename(filePath, '.rt').replace(/[^a-zA-Z0-9_-]/g, '_') || 'output';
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
 * Map compiler severity to a normalized severity string.
 */
export function mapSeverity(s: string): 'error' | 'warning' | 'info' {
  switch (s) {
    case 'error': return 'error';
    case 'warning': return 'warning';
    default: return 'info';
  }
}
