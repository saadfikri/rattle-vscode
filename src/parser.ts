// Pure parsing functions — no vscode dependency, fully testable.

export interface ParsedError {
  file: string;
  line: number;
  column: number;
  severity: 'error' | 'warning' | 'note';
  code: string;
  message: string;
}

// Regex patterns for Rattle compiler output (tried in order)
const ERROR_PATTERNS = [
  // file:line:col: severity[CODE]: message (code bracket optional)
  /^(.+\.(?:rt|antt)):(\d+):(\d+):\s*(error|warning|note)(?:\[(\w+)\])?\s*:\s*(.+)$/,
  // file:line: severity: message (no column)
  /^(.+\.(?:rt|antt)):(\d+):\s*(error|warning|note):\s*(.+)$/,
] as const;

export function parseErrors(stderr: string): ParsedError[] {
  const lines = stderr.split(/\r\n|\r|\n/);
  const errors: ParsedError[] = [];

  for (const line of lines) {
    // Pattern 1: file:line:col: severity[CODE]: message (code bracket optional)
    let match = line.match(ERROR_PATTERNS[0]);
    if (match && match[1] && match[2] && match[3] && match[4] && match[6]) {
      errors.push({
        file: match[1],
        line: parseInt(match[2]),
        column: parseInt(match[3]),
        severity: match[4] as 'error' | 'warning' | 'note',
        code: match[5] ?? '',
        message: match[6],
      });
      continue;
    }

    // Pattern 2: file:line: severity: message (no column)
    match = line.match(ERROR_PATTERNS[1]);
    if (match && match[1] && match[2] && match[3] && match[4]) {
      errors.push({
        file: match[1],
        line: parseInt(match[2]),
        column: 1,
        severity: match[3] as 'error' | 'warning' | 'note',
        code: '',
        message: match[4],
      });
      continue;
    }
  }

  return errors;
}
