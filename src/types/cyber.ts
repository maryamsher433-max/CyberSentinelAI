export type ScannerTab = 'url' | 'message' | 'screenshot';

export type RoutingMode = 'hybrid' | 'cloud' | 'local';

export type Language = 'en' | 'ur';

export type RiskVerdict = 'SAFE' | 'SUSPICIOUS' | 'HIGH RISK';

export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type PiiType = 'PHONE' | 'CNIC' | 'CARD_BANK' | 'EMAIL' | 'OTP';

export interface PiiMatch {
  type: PiiType;
  maskedToken: string;
  count: number;
}

export interface PiiScrubResult {
  sanitizedText: string;
  totalMasked: number;
  breakdown: PiiMatch[];
}

export interface UrlAnatomy {
  rawUrl: string;
  normalizedUrl: string;
  protocol: string;
  isHttps: boolean;
  hostname: string;
  tld: string;
  tldRisk: 'LOW' | 'ELEVATED' | 'HIGH';
  subdomainCount: number;
  pathAndQuery: string;
  pathFlags: string[];
  isIpAddress: boolean;
  isShortener: boolean;
  hasAtSymbolTrick: boolean;
  hasEncodedRedirect: boolean;
  lookalikeTarget?: string;
  parseError?: string;
}

export interface TriggeredRule {
  id: string;
  category: string;
  severity: Severity;
  weight: number;
  description: string;
}

export interface ScanResult {
  id: string;
  timestamp: string;
  scannerType: ScannerTab;
  threatScore: number;
  verdict: RiskVerdict;
  confidence: number;
  latencyMs: number;
  piiMaskedCount: number;
  piiBreakdown: PiiMatch[];
  redFlags: string[];
  safetyProtocols: string[];
  summary: string;
  routingPath: string;
  usedCloudAi: boolean;
  urlAnatomy?: UrlAnatomy;
  triggeredRules: TriggeredRule[];
  sanitizedPayloadPreview: string;
}

export interface TestPreset {
  id: string;
  labelEn: string;
  labelUr: string;
  badge: 'PHISHING' | 'CRYPTO' | 'SMS SCAM' | 'SAFE';
  tab: ScannerTab;
  url?: string;
  pageText?: string;
  messageText?: string;
}
