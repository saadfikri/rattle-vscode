import * as vscode from 'vscode';
import { getConfig, detectBinary, resetCache, showNotFoundWarning } from './config';
import { createDiagnosticCollection, validateDocument, clearDiagnostics, dispose as disposeDiagnostics } from './diagnostics';
import { buildCurrentFile, runCurrentFile, dispose as disposeRunner } from './runner';
import { runDoctor, dispose as disposeDoctor } from './doctor';
import { createStatusBar, updateStatusBar, createRunButton, showRunButton, hideRunButton, dispose as disposeStatusBar } from './statusBar';
import { RattleCodeLensProvider } from './codelens';
import { RattleFormatter, dispose as disposeFormatter } from './formatter';
import { startLspClient, stopLspClient, isLspActive } from './lspClient';
import { isRattleLang } from './sanitize';

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  // Status bar
  const statusBar = createStatusBar();
  context.subscriptions.push(statusBar);

  // Run button in status bar (visible only when a .rt file is active)
  const runButton = createRunButton();
  context.subscriptions.push(runButton);

  function updateRunButtonVisibility(editor: vscode.TextEditor | undefined): void {
    if (editor && isRattleLang(editor.document.languageId)) {
      showRunButton();
    } else {
      hideRunButton();
    }
  }
  updateRunButtonVisibility(vscode.window.activeTextEditor);
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(updateRunButtonVisibility)
  );

  // CodeLens: ▶ Run / ⚙ Build above fn main()
  context.subscriptions.push(
    vscode.languages.registerCodeLensProvider(
      { language: 'rattle' },
      new RattleCodeLensProvider()
    )
  );

  // Language Server Protocol (rattle-lsp) — opt-in via rattle-mac.lsp.enabled
  await startLspClient(context);

  // Formatter: rattle-fmt --stdin on Format Document / format-on-save
  // Skip when LSP is active (the server provides formatting)
  if (!isLspActive()) {
    context.subscriptions.push(
      vscode.languages.registerDocumentFormattingEditProvider(
        { language: 'rattle' },
        new RattleFormatter()
      )
    );
  }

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

  // Validate on save (.rt and .antt files)
  // Skip when LSP is active (the server publishes its own diagnostics)
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument((doc) => {
      if (isLspActive()) { return; }
      if (!isRattleLang(doc.languageId)) { return; }
      const cfg = getConfig();
      if (cfg.validateOnSave && cfg.binaryPath) {
        validateDocument(doc);
      }
    })
  );

  // Clear diagnostics when file is closed
  context.subscriptions.push(
    vscode.workspace.onDidCloseTextDocument((doc) => {
      if (isRattleLang(doc.languageId)) {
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

export async function deactivate(): Promise<void> {
  await stopLspClient();
  disposeDiagnostics();
  disposeRunner();
  disposeDoctor();
  disposeStatusBar();
  disposeFormatter();
}
