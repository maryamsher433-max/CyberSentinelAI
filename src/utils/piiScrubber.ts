import type { PiiMatch, PiiScrubResult, PiiType } from '../types/cyber';

interface PiiPattern {
  type: PiiType;
  token: string;
  regex: RegExp;
}

const PII_PATTERNS: PiiPattern[] = [
  {
    type: 'CNIC',
    token: '[REDACTED_CNIC]',
    // Pakistani CNIC (12345-1234567-1) or 13-digit national ID
    regex: /\b\d{5}-\d{7}-\d{1}\b|\b\d{13}\b/g,
  },
  {
    type: 'CARD_BANK',
    token: '[REDACTED_CARD_BANK]',
    // 14 to 19 digit card or IBAN/bank account sequences
    regex: /\b(?:PK\d{2}[A-Z]{4}\d{16}|\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{2,7})\b/gi,
  },
  {
    type: 'EMAIL',
    token: '[REDACTED_EMAIL]',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  {
    type: 'PHONE',
    token: '[REDACTED_PHONE]',
    // International or local mobile numbers (e.g. +92 300 1234567, 0300-1234567, +1-555-123-4567)
    regex: /(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)\d{3,4}[-.\s]?\d{4}\b|\b03\d{2}[-.\s]?\d{7}\b/g,
  },
  {
    type: 'OTP',
    token: '[REDACTED_OTP]',
    // 4-6 digit codes preceded by OTP/PIN/code context or standalone 4-6 digit tokens
    regex: /\b\d{4,6}\b/g,
  },
];

/**
 * Masks sensitive PII (CNIC, bank/card numbers, emails, phone numbers, 4-6 digit OTPs)
 * client-side before any payload leaves the browser.
 */
export function scrubPii(input: string): PiiScrubResult {
  if (!input.trim()) {
    return { sanitizedText: input, totalMasked: 0, breakdown: [] };
  }

  let sanitized = input;
  const counts = new Map<PiiType, { token: string; count: number }>();

  for (const { type, token, regex } of PII_PATTERNS) {
    let matchCount = 0;
    sanitized = sanitized.replace(regex, (matched) => {
      // Avoid masking port numbers or years like 2025/2026 when not OTP-like if needed,
      // but keep strict 4-6 digit OTP protection for security.
      if (type === 'OTP' && /^(19|20)\d{2}$/.test(matched)) {
        return matched;
      }
      matchCount += 1;
      return token;
    });

    if (matchCount > 0) {
      counts.set(type, { token, count: matchCount });
    }
  }

  const breakdown: PiiMatch[] = Array.from(counts.entries()).map(([type, info]) => ({
    type,
    maskedToken: info.token,
    count: info.count,
  }));

  const totalMasked = breakdown.reduce((sum, item) => sum + item.count, 0);

  return {
    sanitizedText: sanitized,
    totalMasked,
    breakdown,
  };
}
