import * as vscode from 'vscode';
import * as os from 'os';
import { ChildProcess, spawn } from 'child_process';
import { getConfig } from './config';
import { parseErrors } from './parser';
import { mapSeverity, isRattleLang } from './sanitize';

let diagnosticCollection: vscode.DiagnosticCollection;
const debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
const runningProcs = new Map<string, ChildProcess>();

const MAX_STDERR = 1024 * 1024;

const severityMap: Record<string, vscode.DiagnosticSeverity> = {
  error: vscode.DiagnosticSeverity.Error,
  warning: vscode.DiagnosticSeverity.Warning,
  info: vscode.DiagnosticSeverity.Information,
};

function toVsSeverity(s: string): vscode.DiagnosticSeverity {
  return severityMap[mapSeverity(s)] ?? vscode.DiagnosticSeverity.Information;
}

export function createDiagnosticCollection(): vscode.DiagnosticCollection {
  diagnosticCollection = vscode.languages.createDiagnosticCollection('rattle');
  return diagnosticCollection;
}

export function validateDocument(document: vscode.TextDocument): void {
  if (!isRattleLang(document.languageId)) {
    return;
  }

  const key = document.uri.toString();
  const existing = debounceTimers.get(key);
  if (existing) {
    clearTimeout(existing);
  }

  debounceTimers.set(
    key,
    setTimeout(() => {
      debounceTimers.delete(key);
      runValidation(document);
    }, 500)
  );
}

function runValidation(document: vscode.TextDocument): void {
  const config = getConfig();
  if (!config.binaryPath) {
    return;
  }

  const key = document.uri.toString();

  // Kill previous validation for this file if still running
  const prevProc = runningProcs.get(key);
  if (prevProc) {
    prevProc.kill();
    runningProcs.delete(key);
  }

  const filePath = document.fileName;
  const args = ['build', filePath, '-o', os.devNull, ...config.buildFlags];

  const proc = spawn(config.binaryPath, args, {
    cwd: vscode.workspace.workspaceFolders?.[0]?.uri.fsPath,
    timeout: 15000,
  });
  runningProcs.set(key, proc);

  let stderr = '';
  proc.stderr.on('data', (data: Buffer) => {
    if (stderr.length < MAX_STDERR) {
      stderr += data.toString();
    }
  });

  proc.on('close', (code) => {
    // Ignore results from stale processes
    if (runningProcs.get(key) !== proc) { return; }
    runningProcs.delete(key);

    const errors = parseErrors(stderr);
    const diagnostics: vscode.Diagnostic[] = [];

    for (const err of errors) {
      const line = Math.max(0, err.line - 1);
      const col = Math.max(0, err.column - 1);
      const range = new vscode.Range(line, col, line, col + 1);
      const diag = new vscode.Diagnostic(range, err.message, toVsSeverity(err.severity));
      if (err.code) {
        diag.code = err.code;
      }
      diag.source = 'rattle';
      diagnostics.push(diag);
    }

    // If build failed but no parsed errors, show raw stderr
    if (code !== 0 && diagnostics.length === 0 && stderr.trim()) {
      const firstLine = stderr.trim().split('\n')[0] ?? 'Build failed';
      const range = new vscode.Range(0, 0, 0, 1);
      const diag = new vscode.Diagnostic(
        range,
        firstLine,
        vscode.DiagnosticSeverity.Error
      );
      diag.source = 'rattle';
      diagnostics.push(diag);
    }

    diagnosticCollection.set(document.uri, diagnostics);
  });

  proc.on('error', (err) => {
    if (runningProcs.get(key) === proc) {
      runningProcs.delete(key);
    }
    console.error('rattle-mac validation error:', err.message);
  });
}

export function clearDiagnostics(uri: vscode.Uri): void {
  if (!diagnosticCollection) { return; }
  diagnosticCollection.delete(uri);
}

export function dispose(): void {
  for (const timer of debounceTimers.values()) {
    clearTimeout(timer);
  }
  debounceTimers.clear();
  for (const proc of runningProcs.values()) {
    proc.kill();
  }
  runningProcs.clear();
  diagnosticCollection.dispose();
}
