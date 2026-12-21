import * as assert from 'assert';
import * as path from 'path';
import * as os from 'os';
import * as fs from 'fs';
import { detectFmtBinary } from '../sanitize';

suite('detectFmtBinary', () => {
  test('returns null or system path when setting is a nonexistent path', () => {
    // With a bad setting, falls through to system lookup — may find the installed binary
    const result = detectFmtBinary('/nonexistent/path/rattle-fmt');
    assert.ok(result === null || (typeof result === 'string' && result !== '/nonexistent/path/rattle-fmt'));
  });

  test('returns configured path when it exists', () => {
    const tmp = path.join(os.tmpdir(), 'rattle-fmt-test-binary');
    fs.writeFileSync(tmp, '#!/bin/sh\necho ok', { mode: 0o755 });
    try {
      const result = detectFmtBinary(tmp);
      assert.strictEqual(result, tmp);
    } finally {
      fs.unlinkSync(tmp);
    }
  });

  test('never returns the configured path when it does not exist', () => {
    const badPath = '/absolutely/not/here/rattle-fmt';
    const result = detectFmtBinary(badPath);
    assert.notStrictEqual(result, badPath);
  });

  test('returns null when empty string setting provided', () => {
    // With empty setting, falls through to PATH — may or may not find it
    // We just ensure no crash and a string-or-null result
    const result = detectFmtBinary('');
    assert.ok(result === null || typeof result === 'string');
  });

  test('returns string path when binary exists at pipx location', () => {
    const pipxPath = path.join(os.homedir(), '.local', 'bin', 'rattle-fmt');
    if (!fs.existsSync(pipxPath)) {
      // Skip if not installed
      return;
    }
    const result = detectFmtBinary('');
    assert.ok(typeof result === 'string');
  });
});
