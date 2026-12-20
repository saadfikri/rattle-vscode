import * as vscode from 'vscode';
import * as path from 'path';
import { ChildProcess, spawn } from 'child_process';
import { getConfig } from './config';
import { updateStatusBar } from './statusBar';
import { sanitizeOutputName, isRattleLang } from './sanitize';

let buildProc: ChildProcess | undefined;

export function buildCurrentFile(): void {
  const editor = vscode.window.activeTextEditor;
  if (!editor || !isRattleLang(editor.document.languageId)) {
    vscode.window.showWarningMessage('No .rt or .antt file is open.');
    return;
  }

  if (buildProc) {
    vscode.window.showWarningMessage('Build already in progress.');
    return;
  }

  const config = getConfig();
  if (!config.binaryPath) {
    vscode.window.showErrorMessage('rattle-mac not found. Cannot build.');
    return;
  }

  const filePath = editor.document.fileName;
  const outputName = sanitizeOutputName(filePath);
  const outputDir = path.dirname(filePath);
  const outputPath = path.join(outputDir, outputName);

  const start = Date.now();
  updateStatusBar('building');

  const MAX_STDERR = 1024 * 1024;
  const args = ['build', filePath, '-o', outputPath, ...config.buildFlags];
  const proc = spawn(config.binaryPath, args, {
    cwd: outputDir,
    timeout: 30000,
  });
  buildProc = proc;

  let stderr = '';
  proc.stderr.on('data', (data: Buffer) => {
    if (stderr.length < MAX_STDERR) {
      stderr += data.toString();
    }
  });

  proc.on('close', (code) => {
    if (proc !== buildProc) { return; }
    buildProc = undefined;

    if (code === null) {
      updateStatusBar('error');
      vscode.window.showErrorMessage('Build timed out or was killed.');
      return;
    }

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);

    if (code === 0) {
      if (config.showBuildTime) {
        updateStatusBar('success', `${elapsed}s`);
      } else {
        updateStatusBar('ready');
      }
      vscode.window.showInformationMessage(`Build succeeded (${elapsed}s): ${outputPath}`);
    } else {
      updateStatusBar('error');
      const firstLine = stderr.trim().split('\n')[0] || 'Build failed';
      vscode.window.showErrorMessage(`Build failed: ${firstLine}`);
    }
  });

  proc.on('error', (err) => {
    buildProc = undefined;
    updateStatusBar('error');
    vscode.window.showErrorMessage(`Failed to run rattle-mac: ${err.message}`);
  });
}

export function runCurrentFile(): void {
  const editor = vscode.window.activeTextEditor;
  if (!editor || !isRattleLang(editor.document.languageId)) {
    vscode.window.showWarningMessage('No .rt or .antt file is open.');
    return;
  }

  const config = getConfig();
  if (!config.binaryPath) {
    vscode.window.showErrorMessage('rattle-mac not found. Cannot run.');
    return;
  }

  const filePath = editor.document.fileName;

  // Run uses only 'run' subcommand — buildFlags apply to compilation, not execution
  const execution = new vscode.ProcessExecution(config.binaryPath, ['run', filePath]);
  const task = new vscode.Task(
    { type: 'rattle-mac', command: 'run' },
    vscode.TaskScope.Workspace,
    'Rattle Run',
    'rattle-mac',
    execution
  );
  task.presentationOptions = {
    reveal: vscode.TaskRevealKind.Always,
    panel: vscode.TaskPanelKind.Dedicated,
  };
  vscode.tasks.executeTask(task);
}

export function dispose(): void {
  if (buildProc) {
    buildProc.kill();
    buildProc = undefined;
  }
}
