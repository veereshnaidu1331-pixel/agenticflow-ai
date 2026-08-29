const crypto = require('crypto');
const config = require('../config/env');

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

/**
 * Derives a consistent 32-byte key from the configured encryption secret
 */
function getDerivedKey() {
  const secret = config.credentialEncryptionKey || 'default_32_byte_secret_agentflow_dev_key';
  return crypto.createHash('sha256').update(String(secret)).digest();
}

/**
 * Encrypts a plaintext string or object into an AES-256-GCM hex string
 * @param {string|object} data 
 * @returns {string} iv:tag:encryptedData
 */
function encrypt(data) {
  if (data === null || data === undefined) return null;
  const text = typeof data === 'object' ? JSON.stringify(data) : String(data);
  const key = getDerivedKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');

  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

/**
 * Decrypts an AES-256-GCM hex string back to plaintext
 * @param {string} encryptedString 
 * @param {boolean} parseJson - whether to attempt JSON.parse on output
 * @returns {string|object}
 */
function decrypt(encryptedString, parseJson = false) {
  if (!encryptedString || typeof encryptedString !== 'string') return null;
  
  const parts = encryptedString.split(':');
  if (parts.length !== 3) {
    // If not in encrypted format (e.g. legacy plain text during dev), return original or null
    return encryptedString;
  }

  try {
    const [ivHex, tagHex, contentHex] = parts;
    const key = getDerivedKey();
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(tagHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(contentHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    if (parseJson) {
      try {
        return JSON.parse(decrypted);
      } catch {
        return decrypted;
      }
    }
    return decrypted;
  } catch (err) {
    console.error('[Encryption] Failed to decrypt credential payload:', err.message);
    throw new Error('AUTH_DECRYPTION_FAILED');
  }
}

module.exports = {
  encrypt,
  decrypt
};
