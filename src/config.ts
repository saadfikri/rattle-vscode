import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { validateBuildFlags, homeDir, whichBinary } from './sanitize';

export interface RattleMacConfig {
  binaryPath: string | null;
  validateOnSave: boolean;
  buildFlags: string[];
  showBuildTime: boolean;
}

let cachedPath: string | null | undefined;

export function getConfig(): RattleMacConfig {
  const cfg = vscode.workspace.getConfiguration('rattle-mac');
  const rawFlags = cfg.get<string[]>('buildFlags', []);
  const buildFlags = validateBuildFlags(rawFlags);
  return {
    binaryPath: cachedPath ?? null,
    validateOnSave: cfg.get<boolean>('validateOnSave', true),
    buildFlags,
    showBuildTime: cfg.get<boolean>('showBuildTime', true),
  };
}

const IS_WIN = process.platform === 'win32';
const BINARY_NAME = 'rattle-mac';
const VALID_BASENAMES = IS_WIN
  ? new Set(['rattle-mac.exe', 'rattle-mac'])
  : new Set(['rattle-mac']);

export async function detectBinary(): Promise<string | null> {
  cachedPath = undefined;
  const cfg = vscode.workspace.getConfiguration('rattle-mac');
  const configPath = cfg.get<string>('path', '');

  // 1. User-configured path (validate basename)
  if (configPath) {
    const base = path.basename(configPath);
    if (VALID_BASENAMES.has(base) && fs.existsSync(configPath)) {
      cachedPath = configPath;
      return cachedPath;
    }
  }

  // 2. Default install location (~/.rattle-mac/bin/rattle-mac)
  const home = homeDir();
  const exeSuffix = IS_WIN ? '.exe' : '';
  const defaultPath = path.join(home, '.rattle-mac', 'bin', BINARY_NAME + exeSuffix);
  if (fs.existsSync(defaultPath)) {
    cachedPath = defaultPath;
    return cachedPath;
  }

  // 3. Platform-specific well-known paths
  if (!IS_WIN) {
    const brewPath = '/opt/homebrew/bin/rattle-mac';
    if (fs.existsSync(brewPath)) {
      cachedPath = brewPath;
      return cachedPath;
    }
  }

  // 4. PATH lookup (cross-platform)
  const found = whichBinary(BINARY_NAME);
  if (found) {
    cachedPath = found;
    return cachedPath;
  }

  cachedPath = null;
  return null;
}

export function resetCache(): void {
  cachedPath = undefined;
}

export function showNotFoundWarning(): void {
  Promise.resolve(
    vscode.window.showWarningMessage(
      'rattle-mac not found. Install it to enable build, run, and diagnostics.',
      'Install Instructions'
    )
  ).then((choice) => {
    if (choice === 'Install Instructions') {
      vscode.env.openExternal(
        vscode.Uri.parse('https://github.com/saadfikri/rattle-mac#install')
      );
    }
  }).catch(() => {});
}
