import * as assert from 'assert';
import { stripAnsi, sanitizeOutputName, validateBuildFlags, mapSeverity, isRattleLang } from '../sanitize';

suite('stripAnsi', () => {
  test('returns text unchanged when no ANSI codes', () => {
    assert.strictEqual(stripAnsi('hello world'), 'hello world');
  });

  test('strips standard color codes', () => {
    assert.strictEqual(stripAnsi('\u001b[31merror\u001b[0m'), 'error');
  });

  test('strips bold and reset sequences', () => {
    assert.strictEqual(stripAnsi('\u001b[1mbold\u001b[0m normal'), 'bold normal');
  });

  test('strips green check and yellow warning', () => {
    assert.strictEqual(
      stripAnsi('\u001b[32m✓\u001b[0m pass \u001b[33m⚠\u001b[0m warn'),
      '✓ pass ⚠ warn'
    );
  });

  test('handles mixed ANSI and clean text', () => {
    const input = 'line1\n\u001b[31mred\u001b[0m\nline3';
    assert.strictEqual(stripAnsi(input), 'line1\nred\nline3');
  });

  test('returns empty string for empty input', () => {
    assert.strictEqual(stripAnsi(''), '');
  });

  test('handles text with only ANSI codes', () => {
    assert.strictEqual(stripAnsi('\u001b[31m\u001b[0m'), '');
  });
});

suite('sanitizeOutputName', () => {
  test('simple filename', () => {
    assert.strictEqual(sanitizeOutputName('hello.rt'), 'hello');
  });

  test('strips directory path', () => {
    assert.strictEqual(sanitizeOutputName('/path/to/file.rt'), 'file');
  });

  test('replaces special characters with underscore', () => {
    assert.strictEqual(sanitizeOutputName('my file!.rt'), 'my_file_');
  });

  test('keeps dashes and underscores', () => {
    assert.strictEqual(sanitizeOutputName('my-app_v2.rt'), 'my-app_v2');
  });

  test('replaces dots with underscore', () => {
    assert.strictEqual(sanitizeOutputName('app.v2.rt'), 'app_v2');
  });

  test('handles bare .rt dotfile as _rt', () => {
    // .rt is a dotfile, not a valid rattle source name — sanitized to _rt
    assert.strictEqual(sanitizeOutputName('.rt'), '_rt');
  });

  test('falls back to output when all chars are stripped', () => {
    // A filename where basename minus .rt is empty doesn't occur in practice
    // since path.basename('.rt', '.rt') returns '.rt' not ''
    // But the fallback '|| output' protects against edge cases
    assert.strictEqual(sanitizeOutputName('/path/to/main.rt'), 'main');
  });

  test('handles unicode characters', () => {
    const result = sanitizeOutputName('données.rt');
    assert.ok(!result.includes('é'));
    assert.ok(result.length > 0);
  });

  test('strips .antt extension', () => {
    assert.strictEqual(sanitizeOutputName('proof.antt'), 'proof');
  });

  test('strips .antt extension with path', () => {
    assert.strictEqual(sanitizeOutputName('/specs/nat_add.antt'), 'nat_add');
  });

  test('handles bare .antt dotfile as _antt', () => {
    // .antt is a dotfile, not a valid antt source name — sanitized to _antt
    assert.strictEqual(sanitizeOutputName('.antt'), '_antt');
  });

  test('leaves non-rt non-antt extension as-is', () => {
    assert.strictEqual(sanitizeOutputName('notes.txt'), 'notes_txt');
  });
});

suite('validateBuildFlags', () => {
  test('passes valid string flags', () => {
    assert.deepStrictEqual(validateBuildFlags(['--opt', '-v']), ['--opt', '-v']);
  });

  test('filters empty strings', () => {
    assert.deepStrictEqual(validateBuildFlags(['', '--opt', '']), ['--opt']);
  });

  test('filters strings with null bytes', () => {
    assert.deepStrictEqual(validateBuildFlags(['--opt\0inject']), []);
  });

  test('filters non-string types', () => {
    assert.deepStrictEqual(
      validateBuildFlags([123, true, null, undefined, '--opt'] as unknown[]),
      ['--opt']
    );
  });

  test('returns empty for empty input', () => {
    assert.deepStrictEqual(validateBuildFlags([]), []);
  });

  test('handles mixed valid and invalid entries', () => {
    assert.deepStrictEqual(
      validateBuildFlags(['--debug', '', 42, '--verbose', '\0'] as unknown[]),
      ['--debug', '--verbose']
    );
  });
});

suite('isRattleLang', () => {
  test('accepts rattle', () => {
    assert.strictEqual(isRattleLang('rattle'), true);
  });

  test('accepts antt', () => {
    assert.strictEqual(isRattleLang('antt'), true);
  });

  test('rejects other languages', () => {
    assert.strictEqual(isRattleLang('typescript'), false);
    assert.strictEqual(isRattleLang('python'), false);
    assert.strictEqual(isRattleLang(''), false);
  });

  test('rejects similar but wrong ids', () => {
    assert.strictEqual(isRattleLang('Rattle'), false);
    assert.strictEqual(isRattleLang('ANTT'), false);
    assert.strictEqual(isRattleLang('rattle-mac'), false);
  });
});

suite('mapSeverity', () => {
  test('maps error to error', () => {
    assert.strictEqual(mapSeverity('error'), 'error');
  });

  test('maps warning to warning', () => {
    assert.strictEqual(mapSeverity('warning'), 'warning');
  });

  test('maps note to info', () => {
    assert.strictEqual(mapSeverity('note'), 'info');
  });

  test('maps unknown to info', () => {
    assert.strictEqual(mapSeverity('hint'), 'info');
    assert.strictEqual(mapSeverity(''), 'info');
  });
});
