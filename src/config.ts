import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { execFile } from 'child_process';
import { validateBuildFlags } from './sanitize';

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

export async function detectBinary(): Promise<string | null> {
  cachedPath = undefined;
  const cfg = vscode.workspace.getConfiguration('rattle-mac');
  const configPath = cfg.get<string>('path', '');

  // 1. User-configured path (validate basename)
  if (configPath) {
    const base = path.basename(configPath);
    if (base === 'rattle-mac' && fs.existsSync(configPath)) {
      cachedPath = configPath;
      return cachedPath;
    }
  }

  // 2. PATH lookup (async)
  try {
    const which = await execFileAsync('which', ['rattle-mac'], 5000);
    const resolved = which.trim();
    if (resolved && fs.existsSync(resolved)) {
      cachedPath = resolved;
      return cachedPath;
    }
  } catch {
    // not in PATH
  }

  // 3. Default install location
  const home = process.env['HOME'];
  if (home) {
    const defaultPath = path.join(home, '.rattle-mac', 'bin', 'rattle-mac');
    if (fs.existsSync(defaultPath)) {
      cachedPath = defaultPath;
      return cachedPath;
    }
  }

  // 4. Homebrew
  const brewPath = '/opt/homebrew/bin/rattle-mac';
  if (fs.existsSync(brewPath)) {
    cachedPath = brewPath;
    return cachedPath;
  }

  cachedPath = null;
  return null;
}

export function resetCache(): void {
  cachedPath = undefined;
}

function execFileAsync(cmd: string, args: string[], timeout: number): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { timeout, encoding: 'utf-8' }, (err, stdout) => {
      if (err) { reject(err); }
      else { resolve(stdout); }
    });
  });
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
