import * as vscode from 'vscode';
import { getConfig, detectBinary, resetCache, showNotFoundWarning } from './config';
import { createDiagnosticCollection, validateDocument, clearDiagnostics, dispose as disposeDiagnostics } from './diagnostics';
import { buildCurrentFile, runCurrentFile, dispose as disposeRunner } from './runner';
import { runDoctor, dispose as disposeDoctor } from './doctor';
import { createStatusBar, updateStatusBar, dispose as disposeStatusBar } from './statusBar';

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  // Status bar
  const statusBar = createStatusBar();
  context.subscriptions.push(statusBar);

  // Diagnostics
  const diagnostics = createDiagnosticCollection();
  context.subscriptions.push(diagnostics);

  // Detect rattle-mac binary (async, non-blocking)
  const binaryPath = await detectBinary();
  if (binaryPath) {
    updateStatusBar('ready');
  } else {
    updateStatusBar('not-found');
    showNotFoundWarning();
  }

  // Commands
  context.subscriptions.push(
    vscode.commands.registerCommand('rattle-mac.build', buildCurrentFile),
    vscode.commands.registerCommand('rattle-mac.run', runCurrentFile),
    vscode.commands.registerCommand('rattle-mac.doctor', runDoctor)
  );

  // Validate on save (only .rt files)
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument((doc) => {
      if (doc.languageId !== 'rattle') { return; }
      const cfg = getConfig();
      if (cfg.validateOnSave && cfg.binaryPath) {
        validateDocument(doc);
      }
    })
  );

  // Clear diagnostics when file is closed
  context.subscriptions.push(
    vscode.workspace.onDidCloseTextDocument((doc) => {
      if (doc.languageId === 'rattle') {
        clearDiagnostics(doc.uri);
      }
    })
  );

  // Re-detect binary when settings change
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration(async (e) => {
      if (e.affectsConfiguration('rattle-mac')) {
        try {
          resetCache();
          const newPath = await detectBinary();
          updateStatusBar(newPath ? 'ready' : 'not-found');
        } catch (err) {
          console.error('Failed to re-detect rattle-mac:', err);
        }
      }
    })
  );
}

export function deactivate(): void {
  disposeDiagnostics();
  disposeRunner();
  disposeDoctor();
  disposeStatusBar();
}
