const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';
const RAW_KEY = process.env.ENCRYPTION_KEY || '12345678901234567890123456789012';
const KEY = crypto.createHash('sha256').update(String(RAW_KEY)).digest();

/**
 * Encrypts sensitive PII (phone numbers, registration IDs, diagnostic notes) at rest
 */
function encryptText(plainText) {
  if (!plainText) return '';
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(String(plainText), 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
}

/**
 * Decrypts sensitive PII for authorized RBAC sessions
 */
function decryptText(cipherPayload) {
  if (!cipherPayload || !cipherPayload.includes(':')) return cipherPayload || '';
  try {
    const [ivHex, encryptedHex] = cipherPayload.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    return '[Encrypted Record]';
  }
}

module.exports = { encryptText, decryptText };
