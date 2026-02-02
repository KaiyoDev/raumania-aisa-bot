/**
 * Tạo ID giao dịch duy nhất
 */

/**
 * Tạo transaction ID theo format TX + timestamp + random
 * @returns {string} Transaction ID (VD: TX1706889234567ABC)
 */
export function generateTransactionId() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `TX${timestamp}${random}`;
}

/**
 * Validate format của transaction ID
 * @param {string} txId 
 * @returns {boolean}
 */
export function isValidTransactionId(txId) {
  if (!txId || typeof txId !== 'string') return false;
  return /^TX\d{13}[A-Z0-9]{3}$/.test(txId);
}
