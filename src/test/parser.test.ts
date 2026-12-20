import * as assert from 'assert';
import { parseErrors } from '../parser';

suite('parseErrors', () => {
  test('parses file:line:col: error[CODE]: message', () => {
    const stderr = 'main.rt:10:5: error[E0001]: type mismatch\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.file, 'main.rt');
    assert.strictEqual(errors[0]!.line, 10);
    assert.strictEqual(errors[0]!.column, 5);
    assert.strictEqual(errors[0]!.severity, 'error');
    assert.strictEqual(errors[0]!.code, 'E0001');
    assert.strictEqual(errors[0]!.message, 'type mismatch');
  });

  test('parses file:line:col: warning: message (no code)', () => {
    const stderr = 'src/lib.rt:42:12: warning: unused variable\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.file, 'src/lib.rt');
    assert.strictEqual(errors[0]!.line, 42);
    assert.strictEqual(errors[0]!.column, 12);
    assert.strictEqual(errors[0]!.severity, 'warning');
    assert.strictEqual(errors[0]!.code, '');
    assert.strictEqual(errors[0]!.message, 'unused variable');
  });

  test('parses file:line: error: message (no column)', () => {
    const stderr = 'hello.rt:7: error: cannot find module\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.file, 'hello.rt');
    assert.strictEqual(errors[0]!.line, 7);
    assert.strictEqual(errors[0]!.column, 1);
    assert.strictEqual(errors[0]!.severity, 'error');
    assert.strictEqual(errors[0]!.message, 'cannot find module');
  });

  test('parses multiple errors from mixed output', () => {
    const stderr = [
      'a.rt:1:1: error[E001]: first error',
      '   |',
      '   = help: some hint',
      'b.rt:5:3: warning: second issue',
      '',
    ].join('\n');
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 2);
    assert.strictEqual(errors[0]!.file, 'a.rt');
    assert.strictEqual(errors[0]!.severity, 'error');
    assert.strictEqual(errors[1]!.file, 'b.rt');
    assert.strictEqual(errors[1]!.severity, 'warning');
  });

  test('returns empty for non-error output', () => {
    const stderr = 'Building...\nCompiling crate hello\nDone.\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 0);
  });

  test('returns empty for empty string', () => {
    assert.strictEqual(parseErrors('').length, 0);
  });

  test('handles absolute paths', () => {
    const stderr = '/Users/dev/project/src/main.rt:3:8: error[E123]: overflow\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.file, '/Users/dev/project/src/main.rt');
  });

  test('parses note severity', () => {
    const stderr = 'lib.rt:1:1: note[N001]: consider adding a type annotation\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.severity, 'note');
  });

  test('handles requires clause errors', () => {
    const stderr = 'test.rt:5:10: error: requires clause not satisfied\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.code, '');
    assert.strictEqual(errors[0]!.message, 'requires clause not satisfied');
  });

  test('handles paths with spaces', () => {
    const stderr = '/Users/John Doe/my project/main.rt:1:1: error: fail\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.file, '/Users/John Doe/my project/main.rt');
  });

  test('skips lines that almost match but do not', () => {
    const stderr = [
      'error: some general error without file',
      'main.rt:abc: not a number',
      'main.rt:10:5: error[E001]: real error',
    ].join('\n');
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.line, 10);
  });

  test('handles Windows \\r\\n line endings', () => {
    const stderr = 'main.rt:1:1: error: fail\r\nlib.rt:2:3: warning: unused\r\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 2);
    assert.strictEqual(errors[0]!.message, 'fail');
    assert.strictEqual(errors[1]!.message, 'unused');
  });

  test('handles colons in error message', () => {
    const stderr = 'main.rt:5:1: error: expected type: int, found: string\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.message, 'expected type: int, found: string');
  });

  test('handles trailing \\r without \\n', () => {
    const stderr = 'main.rt:1:1: error: msg\r';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.message, 'msg');
  });

  test('parses .antt file errors', () => {
    const stderr = 'specs/nat.antt:12:4: error[E0042]: type mismatch in proof\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.file, 'specs/nat.antt');
    assert.strictEqual(errors[0]!.line, 12);
    assert.strictEqual(errors[0]!.column, 4);
    assert.strictEqual(errors[0]!.severity, 'error');
    assert.strictEqual(errors[0]!.code, 'E0042');
  });

  test('parses .antt no-column format', () => {
    const stderr = 'proofs/add_comm.antt:7: warning: unused hypothesis\n';
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0]!.file, 'proofs/add_comm.antt');
    assert.strictEqual(errors[0]!.column, 1);
    assert.strictEqual(errors[0]!.severity, 'warning');
  });

  test('parses mixed .rt and .antt errors', () => {
    const stderr = [
      'main.rt:1:1: error: type error',
      'specs/nat.antt:5:3: warning: unused lemma',
    ].join('\n');
    const errors = parseErrors(stderr);
    assert.strictEqual(errors.length, 2);
    assert.strictEqual(errors[0]!.file, 'main.rt');
    assert.strictEqual(errors[1]!.file, 'specs/nat.antt');
  });
});
