import * as assert from 'assert';
import { isMainFn } from '../sanitize';

suite('isMainFn', () => {
  test('matches fn main()', () => {
    assert.strictEqual(isMainFn('fn main()'), true);
  });

  test('matches fn main() -> u8 {', () => {
    assert.strictEqual(isMainFn('fn main() -> u8 {'), true);
  });

  test('matches with leading whitespace', () => {
    assert.strictEqual(isMainFn('  fn main()'), true);
  });

  test('matches with tab indent', () => {
    assert.strictEqual(isMainFn('\tfn main()'), true);
  });

  test('matches fn main( ) with spaces', () => {
    assert.strictEqual(isMainFn('fn main( )'), true);
  });

  test('does not match fn other_name()', () => {
    assert.strictEqual(isMainFn('fn safe_add()'), false);
  });

  test('does not match comment line', () => {
    assert.strictEqual(isMainFn('// fn main()'), false);
  });

  test('does not match non-fn main keyword', () => {
    assert.strictEqual(isMainFn('let main = 1;'), false);
  });

  test('does not match inline occurrence', () => {
    assert.strictEqual(isMainFn('call_fn_main()'), false);
  });

  test('returns false for empty line', () => {
    assert.strictEqual(isMainFn(''), false);
  });
});
