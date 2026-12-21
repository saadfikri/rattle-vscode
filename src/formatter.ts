import * as vscode from 'vscode';
import { execFile } from 'child_process';
import { detectFmtBinary } from './sanitize';

export { detectFmtBinary };

let fmtNotFoundShown = false;

function runFmtStdin(fmtPath: string, input: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = execFile(
      fmtPath,
      ['--stdin'],
      { timeout: 5000, encoding: 'utf-8' },
      (err, stdout) => {
        if (err) { reject(err); }
        else { resolve(stdout); }
      }
    );
    if (child.stdin) {
      child.stdin.write(input, 'utf-8');
      child.stdin.end();
    }
  });
}

export class RattleFormatter implements vscode.DocumentFormattingEditProvider {
  async provideDocumentFormattingEdits(
    document: vscode.TextDocument,
    _options: vscode.FormattingOptions,
    _token: vscode.CancellationToken
  ): Promise<vscode.TextEdit[]> {
    const cfg = vscode.workspace.getConfiguration('rattle-mac');
    const fmtPath = detectFmtBinary(cfg.get<string>('fmtPath', ''));

    if (!fmtPath) {
      if (!fmtNotFoundShown) {
        fmtNotFoundShown = true;
        const installCmd = 'pipx install rattle-fmt';
        vscode.window.showErrorMessage(
          `rattle-fmt not found. Run: ${installCmd}`,
          'Copy Command',
          'Docs'
        ).then((choice) => {
          if (choice === 'Copy Command') {
            void vscode.env.clipboard.writeText(installCmd);
          } else if (choice === 'Docs') {
            void vscode.env.openExternal(
              vscode.Uri.parse('https://github.com/saadfikri/rattle-fmt#install')
            );
          }
        }, () => {});
      }
      return [];
    }

    const original = document.getText();

    try {
      const formatted = await runFmtStdin(fmtPath, original);
      if (formatted === original) { return []; }

      const fullRange = new vscode.Range(
        document.positionAt(0),
        document.positionAt(original.length)
      );
      return [vscode.TextEdit.replace(fullRange, formatted)];
    } catch {
      return [];
    }
  }
}

export function dispose(): void {
  fmtNotFoundShown = false;
}
