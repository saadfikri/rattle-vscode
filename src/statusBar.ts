import * as vscode from 'vscode';

let statusBarItem: vscode.StatusBarItem;
let runButton: vscode.StatusBarItem | undefined;
let resetTimer: ReturnType<typeof setTimeout> | undefined;

export function createStatusBar(): vscode.StatusBarItem {
  statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    100
  );
  statusBarItem.command = 'rattle-mac.doctor';
  statusBarItem.show();
  return statusBarItem;
}

export function updateStatusBar(
  state: 'ready' | 'not-found' | 'building' | 'success' | 'error',
  detail?: string
): void {
  if (!statusBarItem) {
    return;
  }

  if (resetTimer) {
    clearTimeout(resetTimer);
    resetTimer = undefined;
  }

  switch (state) {
    case 'ready':
      statusBarItem.text = '$(check) Rattle';
      statusBarItem.tooltip = 'rattle-mac is installed. Click to run doctor.';
      statusBarItem.backgroundColor = undefined;
      break;
    case 'not-found':
      statusBarItem.text = '$(warning) Rattle';
      statusBarItem.tooltip = 'rattle-mac not found. Click for details.';
      statusBarItem.backgroundColor = new vscode.ThemeColor(
        'statusBarItem.warningBackground'
      );
      break;
    case 'building':
      statusBarItem.text = '$(sync~spin) Rattle: building...';
      statusBarItem.tooltip = 'Building...';
      statusBarItem.backgroundColor = undefined;
      break;
    case 'success':
      statusBarItem.text = `$(check) Rattle: ${detail || 'done'}`;
      statusBarItem.tooltip = `Build succeeded in ${detail || '?'}`;
      statusBarItem.backgroundColor = undefined;
      // Reset to ready after 5 seconds
      resetTimer = setTimeout(() => updateStatusBar('ready'), 5000);
      break;
    case 'error':
      statusBarItem.text = '$(error) Rattle: build failed';
      statusBarItem.tooltip = 'Build failed. Check Problems panel.';
      statusBarItem.backgroundColor = new vscode.ThemeColor(
        'statusBarItem.errorBackground'
      );
      // Reset to ready after 10 seconds
      resetTimer = setTimeout(() => updateStatusBar('ready'), 10000);
      break;
  }
}

export function createRunButton(): vscode.StatusBarItem {
  runButton = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 99);
  runButton.text = '$(play) Run';
  runButton.command = 'rattle-mac.run';
  runButton.tooltip = 'Run current Rattle file (F5)';
  return runButton;
}

export function showRunButton(): void {
  runButton?.show();
}

export function hideRunButton(): void {
  runButton?.hide();
}

export function dispose(): void {
  if (resetTimer) {
    clearTimeout(resetTimer);
    resetTimer = undefined;
  }
  if (statusBarItem) {
    statusBarItem.dispose();
    statusBarItem = undefined!;
  }
  if (runButton) {
    runButton.dispose();
    runButton = undefined;
  }
}
