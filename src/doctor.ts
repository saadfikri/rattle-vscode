import * as vscode from 'vscode';
import { ChildProcess, spawn } from 'child_process';
import { getConfig } from './config';
import { stripAnsi } from './sanitize';

let outputChannel: vscode.OutputChannel | undefined;
let doctorProc: ChildProcess | undefined;
const MAX_OUTPUT = 1024 * 1024;

function getOutputChannel(): vscode.OutputChannel {
  if (!outputChannel) {
    outputChannel = vscode.window.createOutputChannel('Rattle');
  }
  return outputChannel;
}

export function runDoctor(): void {
  const config = getConfig();
  if (!config.binaryPath) {
    vscode.window.showErrorMessage(
      'rattle-mac not found. Install it first: https://github.com/saadfikri/rattle-mac'
    );
    return;
  }

  const channel = getOutputChannel();
  channel.clear();
  channel.show(true);
  channel.appendLine('Running rattle-mac doctor...\n');

  const proc = spawn(config.binaryPath, ['doctor'], { timeout: 15000 });
  doctorProc = proc;

  let output = '';
  proc.stdout.on('data', (data: Buffer) => {
    if (output.length < MAX_OUTPUT) { output += data.toString(); }
  });
  proc.stderr.on('data', (data: Buffer) => {
    if (output.length < MAX_OUTPUT) { output += data.toString(); }
  });

  proc.on('close', (code) => {
    if (doctorProc === proc) { doctorProc = undefined; }
    const clean = stripAnsi(output);
    channel.appendLine(clean);

    if (code === 0) {
      vscode.window.showInformationMessage('rattle-mac: all checks passed.');
    } else {
      vscode.window.showWarningMessage('rattle-mac doctor found issues. See Output panel.');
    }
  });

  proc.on('error', (err) => {
    if (doctorProc === proc) { doctorProc = undefined; }
    channel.appendLine(`Failed to run rattle-mac doctor: ${err.message}`);
    vscode.window.showErrorMessage('Failed to run rattle-mac.');
  });
}

export function dispose(): void {
  if (doctorProc) {
    doctorProc.kill();
    doctorProc = undefined;
  }
  if (outputChannel) {
    outputChannel.dispose();
  }
}
