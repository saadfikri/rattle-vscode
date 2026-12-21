import * as vscode from 'vscode';
import { getConfig } from './config';
import { isMainFn } from './sanitize';

export { isMainFn };

export class RattleCodeLensProvider implements vscode.CodeLensProvider {
  provideCodeLenses(document: vscode.TextDocument): vscode.CodeLens[] {
    const cfg = vscode.workspace.getConfiguration('rattle-mac');
    if (!cfg.get<boolean>('codeLens', true)) { return []; }
    if (!getConfig().binaryPath) { return []; }

    const lenses: vscode.CodeLens[] = [];
    for (let i = 0; i < document.lineCount; i++) {
      const line = document.lineAt(i);
      if (isMainFn(line.text)) {
        const range = new vscode.Range(i, 0, i, line.text.length);
        lenses.push(new vscode.CodeLens(range, {
          title: '▶ Run',
          command: 'rattle-mac.run',
          tooltip: 'Run with rattle-mac (F5)',
        }));
        lenses.push(new vscode.CodeLens(range, {
          title: '⚙ Build',
          command: 'rattle-mac.build',
          tooltip: 'Build with rattle-mac (⌘⇧B)',
        }));
        break; // only one main per file
      }
    }
    return lenses;
  }
}
