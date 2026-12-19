import type { Language, RiskVerdict, TriggeredRule, UrlAnatomy } from '../types/cyber';

const SUSPICIOUS_TLDS = new Set([
  '.xyz', '.top', '.click', '.loan', '.zip', '.gq', '.tk', '.ml', '.cf', '.ga',
  '.work', '.cam', '.buzz', '.icu', '.rest', '.fit', '.surf', '.monster', '.quest',
]);

const ELEVATED_TLDS = new Set(['.info', '.biz', '.online', '.site', '.club', '.live', '.vip', '.cc']);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'rebrand.ly', 'cutt.ly', 'shorturl.at', 'rb.gy', 'tiny.cc', 'lnkd.in',
]);

const HIGH_RISK_PATH_KEYWORDS = [
  'login', 'signin', 'verify', 'kyc', 'wallet', 'wallet-connect', 'claim',
  'urgent', 'update-bank', 'password', 'otp', 'confirm', 'bonus', 'airdrop',
  'suspend', 'blocked', 'unlock', 'security-check', 'billing', 'invoice',
];

const PROTECTED_BRANDS = [
  'paypal', 'microsoft', 'google', 'apple', 'amazon', 'binance', 'coinbase',
  'metamask', 'easypaisa', 'jazzcash', 'hbl', 'meezan', 'ubl', 'mcb',
  'alfalah', 'nayapay', 'sadapay', 'whatsapp', 'facebook', 'instagram',
  'netflix', 'dhl', 'fedex', 'tcs',
];

const TRUSTED_EXACT_DOMAINS = new Set([
  'google.com', 'www.google.com', 'github.com', 'www.github.com',
  'microsoft.com', 'www.microsoft.com', 'apple.com', 'www.apple.com',
  'wikipedia.org', 'en.wikipedia.org', 'cloudflare.com', 'www.cloudflare.com',
  'vercel.com', 'www.vercel.com',
]);

function normalizeHomoglyphs(input: string): string {
  return input
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function detectLookalike(hostname: string): string | undefined {
  const lowerHost = hostname.toLowerCase();
  if (TRUSTED_EXACT_DOMAINS.has(lowerHost)) return undefined;

  const normalized = normalizeHomoglyphs(lowerHost);
  for (const brand of PROTECTED_BRANDS) {
    const exactOfficial = lowerHost === `${brand}.com` || lowerHost === `www.${brand}.com` || lowerHost.endsWith(`.${brand}.com`);
    if (exactOfficial) continue;

    // Check direct brand keyword inside hyphenated/lookalike domain or homoglyph match
    if (lowerHost.includes(brand) || normalized.includes(brand)) {
      return brand;
    }
    // Special check for '1' -> 'i' (e.g. paypa1 vs paypal handled above, micros0ft -> microsoft)
    const iNormalized = lowerHost.replace(/1/g, 'i').replace(/0/g, 'o');
    if (iNormalized.includes(brand)) {
      return brand;
    }
  }
  return undefined;
}

export interface UrlForensicOutput {
  anatomy: UrlAnatomy;
  rules: TriggeredRule[];
  threatScore: number;
  verdict: RiskVerdict;
  confidence: number;
  redFlags: string[];
  safetyProtocols: string[];
  summary: string;
}

export function analyzeUrlForensics(
  rawUrl: string,
  pageText: string = '',
  lang: Language = 'en'
): UrlForensicOutput {
  const trimmed = rawUrl.trim();
  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed);
  const normalizedInput = hasScheme ? trimmed : `http://${trimmed}`;

  const rules: TriggeredRule[] = [];
  const redFlags: string[] = [];

  let parsed: URL | null = null;
  let parseError: string | undefined;

  try {
    parsed = new URL(normalizedInput);
  } catch {
    parseError = 'Malformed URL structure';
  }

  const protocol = parsed?.protocol ?? 'unknown:';
  const isHttps = protocol === 'https:';
  const hostname = (parsed?.hostname ?? trimmed.split('/')[0] ?? '').toLowerCase();
  const pathAndQuery = parsed ? `${parsed.pathname}${parsed.search}${parsed.hash}` : '';

  const parts = hostname.split('.').filter(Boolean);
  const tld = parts.length >= 2 ? `.${parts[parts.length - 1]}` : 'none';
  const subdomainCount = Math.max(0, parts.length - 2);

  const isIpAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname.startsWith('[');
  const isShortener = URL_SHORTENERS.has(hostname);
  const hasAtSymbolTrick = trimmed.includes('@');
  const lowerFull = trimmed.toLowerCase();
  const hasEncodedRedirect =
    /%2f|%3a|redirect=|next=|url=|return=|dest=|goto=/i.test(lowerFull);

  let tldRisk: 'LOW' | 'ELEVATED' | 'HIGH' = 'LOW';
  if (SUSPICIOUS_TLDS.has(tld)) tldRisk = 'HIGH';
  else if (ELEVATED_TLDS.has(tld)) tldRisk = 'ELEVATED';

  const lookalikeTarget = detectLookalike(hostname);
  const pathFlags = HIGH_RISK_PATH_KEYWORDS.filter((kw) =>
    pathAndQuery.toLowerCase().includes(kw) || hostname.toLowerCase().includes(kw)
  );

  // Rule 1: Protocol security
  if (!isHttps) {
    rules.push({
      id: 'URL_INSECURE_HTTP',
      category: 'Transport Security',
      severity: 'MEDIUM',
      weight: 22,
      description: 'URL uses unencrypted HTTP instead of HTTPS.',
    });
    redFlags.push(
      lang === 'ur'
        ? 'Link ghair-mehfooz HTTP protocol istemal kar raha hai (HTTPS nahi hai).'
        : 'Unencrypted HTTP protocol detected (missing TLS/HTTPS).'
    );
  }

  // Rule 2: Raw IP address
  if (isIpAddress) {
    rules.push({
      id: 'URL_RAW_IP',
      category: 'Host Identity',
      severity: 'HIGH',
      weight: 35,
      description: 'Hostname is a raw IP address rather than a registered domain.',
    });
    redFlags.push(
      lang === 'ur'
        ? 'Domain ki jagah direct IP address istemal ho raha hai.'
        : 'Raw IP address used in place of a legitimate domain name.'
    );
  }

  // Rule 3: Suspicious TLD
  if (tldRisk === 'HIGH') {
    rules.push({
      id: 'URL_HIGH_RISK_TLD',
      category: 'Domain Reputation',
      severity: 'HIGH',
      weight: 28,
      description: `High-abuse top-level domain (${tld}) frequently used in phishing campaigns.`,
    });
    redFlags.push(
      lang === 'ur'
        ? `Mashkook aur high-risk TLD (${tld}) paya gaya jo aksar phishing mein use hota hai.`
        : `High-risk TLD (${tld}) commonly associated with disposable phishing domains.`
    );
  } else if (tldRisk === 'ELEVATED') {
    rules.push({
      id: 'URL_ELEVATED_TLD',
      category: 'Domain Reputation',
      severity: 'LOW',
      weight: 10,
      description: `Elevated-risk TLD (${tld}) requires additional verification.`,
    });
  }

  // Rule 4: Lookalike / Typosquatting
  if (lookalikeTarget) {
    rules.push({
      id: 'URL_BRAND_IMPERSONATION',
      category: 'Brand Impersonation',
      severity: 'CRITICAL',
      weight: 38,
      description: `Domain mimics or impersonates protected brand "${lookalikeTarget}".`,
    });
    redFlags.push(
      lang === 'ur'
        ? `Yeh domain mashhoor brand "${lookalikeTarget.toUpperCase()}" ki naqal (typosquatting) kar raha hai.`
        : `Lookalike/typosquatting pattern impersonating "${lookalikeTarget.toUpperCase()}".`
    );
  }

  // Rule 5: Excessive subdomains
  if (subdomainCount >= 3) {
    rules.push({
      id: 'URL_EXCESSIVE_SUBDOMAINS',
      category: 'Obfuscation',
      severity: 'MEDIUM',
      weight: 18,
      description: `Excessive subdomain depth (${subdomainCount} subdomains) used to obscure true root domain.`,
    });
    redFlags.push(
      lang === 'ur'
        ? `Asli domain chhupane ke liye bohat zyada subdomains (${subdomainCount}) lagaye gaye hain.`
        : `Excessive subdomain nesting (${subdomainCount} levels) obscuring root domain.`
    );
  }

  // Rule 6: URL shortener
  if (isShortener) {
    rules.push({
      id: 'URL_SHORTENER',
      category: 'Obfuscation',
      severity: 'MEDIUM',
      weight: 20,
      description: 'URL shortener masks the final destination.',
    });
    redFlags.push(
      lang === 'ur'
        ? 'URL shortener istemal hua hai jo asli destination chhupata hai.'
        : 'URL shortener detected — final destination is hidden.'
    );
  }

  // Rule 7: @ symbol trick
  if (hasAtSymbolTrick) {
    rules.push({
      id: 'URL_AT_TRICK',
      category: 'Credential Trick',
      severity: 'CRITICAL',
      weight: 35,
      description: 'Contains "@" symbol trick that causes browsers to ignore preceding text as userinfo.',
    });
    redFlags.push(
      lang === 'ur'
        ? 'Link mein "@" trick hai jo user ko dhoka de kar kisi aur site par le ja sakti hai.'
        : 'Deceptive "@" userinfo trick detected in URL authority section.'
    );
  }

  // Rule 8: Encoded redirect
  if (hasEncodedRedirect) {
    rules.push({
      id: 'URL_ENCODED_REDIRECT',
      category: 'Redirect Abuse',
      severity: 'MEDIUM',
      weight: 16,
      description: 'Suspicious redirect parameter or percent-encoded path sequence detected.',
    });
    redFlags.push(
      lang === 'ur'
        ? 'URL mein redirect parameter ya encoded path mojood hai.'
        : 'Open redirect parameter or encoded path sequence detected.'
    );
  }

  // Rule 9: High-risk path/host keywords
  if (pathFlags.length > 0) {
    const weight = Math.min(26, pathFlags.length * 9);
    rules.push({
      id: 'URL_HIGH_RISK_KEYWORDS',
      category: 'Intent Analysis',
      severity: pathFlags.length >= 2 ? 'HIGH' : 'MEDIUM',
      weight,
      description: `High-risk action keywords found: ${pathFlags.join(', ')}.`,
    });
    redFlags.push(
      lang === 'ur'
        ? `Khatarnak alfaz (${pathFlags.join(', ')}) URL mein shamil hain.`
        : `High-risk credential/action keywords detected: ${pathFlags.join(', ')}.`
    );
  }

  // Rule 10: Optional page text claims
  if (pageText.trim().length > 0) {
    const lowerText = pageText.toLowerCase();
    const scamClaimHits = [
      'otp', 'pin', 'cvv', 'urgent', 'suspended', 'blocked', 'kyc',
      'claim now', 'seed phrase', 'private key', 'connect wallet', 'verify account',
    ].filter((kw) => lowerText.includes(kw));

    if (scamClaimHits.length > 0) {
      rules.push({
        id: 'PAGE_TEXT_SCAM_CLAIMS',
        category: 'Page Content',
        severity: 'HIGH',
        weight: Math.min(25, scamClaimHits.length * 8),
        description: `Pasted page content contains high-risk claims: ${scamClaimHits.join(', ')}.`,
      });
      redFlags.push(
        lang === 'ur'
          ? `Website ke text mein mashkook claims (${scamClaimHits.join(', ')}) paye gaye.`
          : `Suspicious page claims detected: ${scamClaimHits.join(', ')}.`
      );
    }
  }

  if (parseError) {
    rules.push({
      id: 'URL_MALFORMED',
      category: 'Syntax',
      severity: 'MEDIUM',
      weight: 20,
      description: parseError,
    });
    redFlags.push(lang === 'ur' ? 'URL ka format ghalat ya mashkook hai.' : 'Malformed URL syntax.');
  }

  let rawScore = rules.reduce((acc, r) => acc + r.weight, 0);

  // Trusted exact domain bonus reduction if no critical tricks
  if (TRUSTED_EXACT_DOMAINS.has(hostname) && isHttps && !hasAtSymbolTrick && !hasEncodedRedirect) {
    rawScore = Math.max(0, Math.min(rawScore, 5));
  }

  const threatScore = Math.min(100, Math.max(0, rawScore));

  let verdict: RiskVerdict = 'SAFE';
  if (threatScore >= 60) verdict = 'HIGH RISK';
  else if (threatScore >= 25) verdict = 'SUSPICIOUS';

  const confidence =
    verdict === 'HIGH RISK'
      ? Math.min(98, 78 + Math.round(threatScore * 0.2))
      : verdict === 'SUSPICIOUS'
        ? 76
        : TRUSTED_EXACT_DOMAINS.has(hostname)
          ? 96
          : 82;

  const safetyProtocols =
    verdict === 'HIGH RISK'
      ? lang === 'ur'
        ? [
            'Is link par hargiz click na karein aur na hi koi password ya OTP darj karein.',
            'Apne bank ya wallet ki sirf official app ya verified website khud type kar ke kholein.',
            'Agar ghalti se details de di hain to foran apna password aur PIN tabdeel karein.',
          ]
        : [
            'Do NOT click this link or enter credentials, OTPs, or wallet seed phrases.',
            'Navigate directly to the official service via a bookmarked URL or official mobile app.',
            'Report and block the sender domain immediately; rotate passwords if already visited.',
          ]
      : verdict === 'SUSPICIOUS'
        ? lang === 'ur'
          ? [
              'Kisi bhi login ya payment se pehle domain ki spelling dobara check karein.',
              'URL shortener ya redirect wale links par sensitive maloomat na dein.',
            ]
          : [
              'Verify the exact root domain spelling before entering any sensitive information.',
              'Avoid submitting credentials or connecting crypto wallets on unverified destinations.',
            ]
        : lang === 'ur'
          ? [
              'URL structure mehfooz lag rahi hai, phir bhi login karte waqt browser padlock check karein.',
            ]
          : [
              'URL anatomy appears clean; always confirm the browser padlock and exact domain before signing in.',
            ];

  const summary =
    verdict === 'HIGH RISK'
      ? lang === 'ur'
        ? `Khatra: Yeh URL (${hostname}) phishing ya fraud ke multiple nishanat dikha raha hai.`
        : `High-confidence phishing/fraud indicators detected on ${hostname}.`
      : verdict === 'SUSPICIOUS'
        ? lang === 'ur'
          ? `Ehtiyat: Is URL (${hostname}) mein kuch mashkook nishanat paye gaye hain.`
          : `Suspicious anomalies detected on ${hostname}; proceed with caution.`
        : lang === 'ur'
          ? `Mehfooz: Is URL (${hostname}) mein koi wazeh phishing nishani nahi mili.`
          : `No malicious URL anomalies detected for ${hostname}.`;

  return {
    anatomy: {
      rawUrl: trimmed,
      normalizedUrl: normalizedInput,
      protocol,
      isHttps,
      hostname,
      tld,
      tldRisk,
      subdomainCount,
      pathAndQuery: pathAndQuery || '/',
      pathFlags,
      isIpAddress,
      isShortener,
      hasAtSymbolTrick,
      hasEncodedRedirect,
      lookalikeTarget,
      parseError,
    },
    rules,
    threatScore,
    verdict,
    confidence,
    redFlags,
    safetyProtocols,
    summary,
  };
}
