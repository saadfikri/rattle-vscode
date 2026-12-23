import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { execFileSync } from 'child_process';
import {
  LanguageClient,
  LanguageClientOptions,
  ServerOptions,
} from 'vscode-languageclient/node';

let client: LanguageClient | undefined;
let _lspActive = false;

/**
 * Returns true when the LSP client is running and handling features.
 * When true, the built-in diagnostics/formatter should stand down.
 */
export function isLspActive(): boolean {
  return _lspActive;
}

/**
 * Detect the rattle-lsp binary.
 *
 * Resolution order:
 *  1. User-configured `rattle-mac.lsp.path`
 *  2. `~/.local/bin/rattle-lsp`  (pipx default)
 *  3. `rattle-lsp` on PATH (via `which`)
 */
function detectLspBinary(): string | null {
  const cfg = vscode.workspace.getConfiguration('rattle-mac');
  const userPath = cfg.get<string>('lsp.path', '');

  if (userPath && fs.existsSync(userPath)) {
    return userPath;
  }

  const home = process.env['HOME'] || '';
  const candidates = [
    path.join(home, '.local', 'bin', 'rattle-lsp'),
    '/usr/local/bin/rattle-lsp',
    '/opt/homebrew/bin/rattle-lsp',
  ];
  for (const p of candidates) {
    if (p && fs.existsSync(p)) {
      return p;
    }
  }

  try {
    const result = execFileSync('which', ['rattle-lsp'], {
      encoding: 'utf-8',
      timeout: 3000,
    }) as string;
    const resolved = result.trim();
    if (resolved && fs.existsSync(resolved)) {
      return resolved;
    }
  } catch {
    // not in PATH
  }

  return null;
}

/**
 * Start the rattle-lsp language server if `rattle-mac.lsp.enabled` is true.
 */
export async function startLspClient(context: vscode.ExtensionContext): Promise<void> {
  const cfg = vscode.workspace.getConfiguration('rattle-mac');
  const enabled = cfg.get<boolean>('lsp.enabled', false);

  if (!enabled) {
    return;
  }

  const lspBinary = detectLspBinary();
  if (!lspBinary) {
    vscode.window.showWarningMessage(
      'rattle-lsp not found. Install it with: pipx install rattle-lsp',
      'Copy Command'
    ).then((choice) => {
      if (choice === 'Copy Command') {
        void vscode.env.clipboard.writeText('pipx install rattle-lsp');
      }
    }, () => {});
    return;
  }

  const serverOptions: ServerOptions = {
    command: lspBinary,
    args: [],
  };

  const clientOptions: LanguageClientOptions = {
    documentSelector: [
      { scheme: 'file', language: 'rattle' },
    ],
    synchronize: {
      fileEvents: vscode.workspace.createFileSystemWatcher('**/*.rt'),
    },
    outputChannelName: 'Rattle LSP',
  };

  client = new LanguageClient(
    'rattle-lsp',
    'Rattle Language Server',
    serverOptions,
    clientOptions
  );

  try {
    await client.start();
    _lspActive = true;
    context.subscriptions.push({
      dispose: () => {
        void stopLspClient();
      },
    });
    console.log(`rattle-lsp started: ${lspBinary}`);
  } catch (err) {
    _lspActive = false;
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Failed to start rattle-lsp:', msg);
    vscode.window.showErrorMessage(`Failed to start rattle-lsp: ${msg}`);
  }
}

/**
 * Stop the language server gracefully.
 */
export async function stopLspClient(): Promise<void> {
  _lspActive = false;
  if (client) {
    try {
      await client.stop();
    } catch {
      // already stopped
    }
    client = undefined;
  }
}
