// Unambiguous characters (no 0/O, 1/I/L) for the random part.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function randomSuffix(length = 5) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

/** First 3 alphanumeric chars, upper-cased, padded with X. */
export function skuPrefix(text, fallback) {
  const clean = (text || '')
    .normalize('NFKD')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return (clean.slice(0, 3) || fallback).padEnd(3, 'X');
}

/**
 * Builds a SKU from product data, e.g. "SON-AUD-AUR-7K2QF"
 * (brand - category - product name - random).
 */
export function buildSku({ brandName, categoryName, productName, suffix }) {
  return [
    skuPrefix(brandName, 'GEN'),
    skuPrefix(categoryName, 'GEN'),
    skuPrefix(productName, 'PRD'),
    suffix,
  ].join('-');
}
