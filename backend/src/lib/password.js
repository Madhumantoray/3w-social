// bcryptjs hashes at most the first 72 bytes of a password and quietly ignores
// everything after that, so two different passwords that share their first 72
// bytes are the same password to it. The limit is in bytes rather than
// characters because a password written in a non-Latin script costs two or
// three bytes per character in UTF-8.
const BCRYPT_MAX_PASSWORD_BYTES = 72;

const MIN_PASSWORD_LENGTH = 6;

const byteLength = (value) => Buffer.byteLength(value, 'utf8');

/**
 * Check a password before it is hashed.
 *
 * Returns { ok: true } or { ok: false, message } so the caller can answer with
 * the same 400 shape it uses for the other signup rules.
 */
const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` };
  }

  if (byteLength(password) > BCRYPT_MAX_PASSWORD_BYTES) {
    return {
      ok: false,
      message: `Password must be at most ${BCRYPT_MAX_PASSWORD_BYTES} bytes (roughly ${BCRYPT_MAX_PASSWORD_BYTES} characters)`,
    };
  }

  return { ok: true };
};

module.exports = {
  BCRYPT_MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
  validatePassword,
};
