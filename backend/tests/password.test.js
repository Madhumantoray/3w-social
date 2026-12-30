const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');

const { BCRYPT_MAX_PASSWORD_BYTES, validatePassword } = require('../src/lib/password');

// 'a' is one byte in UTF-8, so characters and bytes agree here.
const AT_LIMIT = 'a'.repeat(BCRYPT_MAX_PASSWORD_BYTES);
const OVER_LIMIT = 'a'.repeat(BCRYPT_MAX_PASSWORD_BYTES) + 'b';

test('a password under the minimum length is refused', () => {
  const result = validatePassword('abc');

  assert.equal(result.ok, false);
  assert.match(result.message, /at least 6 characters/);
});

test('an ordinary password is accepted', () => {
  assert.deepEqual(validatePassword('CorrectHorse1'), { ok: true });
});

test('a password exactly at the limit is accepted', () => {
  assert.deepEqual(validatePassword(AT_LIMIT), { ok: true });
});

test('a password past the limit is refused instead of being truncated', () => {
  const result = validatePassword(OVER_LIMIT);

  assert.equal(result.ok, false);
  assert.match(result.message, /at most 72 bytes/);
});

test('the limit is counted in bytes, not characters', () => {
  // 'é' is two bytes in UTF-8: 36 of them sit exactly at the limit, 37 go past
  // it while still being short in characters.
  assert.deepEqual(validatePassword('é'.repeat(36)), { ok: true });
  assert.equal(validatePassword('é'.repeat(37)).ok, false);
});

test('bcrypt would accept a second long password as the first one', () => {
  // This is the behaviour the rule above exists to keep out of the database.
  const hash = bcrypt.hashSync(OVER_LIMIT, 4);

  assert.equal(bcrypt.compareSync(AT_LIMIT + 'different', hash), true);
});
