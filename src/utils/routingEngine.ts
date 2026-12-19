import type { Language, RoutingMode, ScanResult } from '../types/cyber';
import {
  analyzeScreenshotWithGemini,
  analyzeTextWithGemini,
  isGeminiConfigured,
} from './geminiClient';
import { analyzeMessageForensics } from './messageForensics';
import { scrubPii } from './piiScrubber';
import { analyzeUrlForensics } from './urlForensics';

function makeId(): string {
  return `CS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export interface UrlScanInput {
  url: string;
  pageText?: string;
  routingMode: RoutingMode;
  lang: Language;
}

export interface MessageScanInput {
  messageText: string;
  routingMode: RoutingMode;
  lang: Language;
}

export interface ScreenshotScanInput {
  base64Data: string;
  mimeType: string;
  fileName: string;
  notes?: string;
  routingMode: RoutingMode;
  lang: Language;
}

export async function executeUrlScan(input: UrlScanInput): Promise<ScanResult> {
  const start = performance.now();
  const { url, pageText = '', routingMode, lang } = input;

  // Step 1: Client-side PII scrubbing on page text & query string
  const combinedForScrub = pageText.trim()
    ? `URL: ${url.trim()}\nPage Claims:\n${pageText.trim()}`
    : `URL: ${url.trim()}`;
  const pii = scrubPii(combinedForScrub);

  // Step 2: Deterministic URL Forensic Analysis
  const local = analyzeUrlForensics(url, pageText, lang);

  let threatScore = local.threatScore;
  let verdict = local.verdict;
  let confidence = local.confidence;
  let redFlags = local.redFlags;
  let safetyProtocols = local.safetyProtocols;
  let summary = local.summary;
  let usedCloudAi = false;
  let routingPath = 'Local Only -> Deterministic URL Forensics';

  const hasKey = isGeminiConfigured();

  if (routingMode === 'local') {
    routingPath = 'Local Only -> Zero-Network Heuristics';
  } else if (routingMode === 'hybrid') {
    if (local.threatScore < 25) {
      routingPath = 'Hybrid Auto -> Local Fast-Path (Low Risk)';
    } else if (!hasKey) {
      routingPath = 'Hybrid Auto -> Local Fallback (No API Key)';
    } else {
      const localContext = `Score=${local.threatScore}, Rules=[${local.rules.map((r) => r.id).join(', ')}], Host=${local.anatomy.hostname}, TLD=${local.anatomy.tld}`;
      const aiRes = await analyzeTextWithGemini('url', pii.sanitizedText, localContext, lang);
      if (aiRes) {
        usedCloudAi = true;
        routingPath = 'Hybrid Auto -> Escalated to Gemini 2.5 Flash';
        threatScore = Math.round(local.threatScore * 0.45 + aiRes.threatScore * 0.55);
        verdict = threatScore >= 60 ? 'HIGH RISK' : threatScore >= 25 ? 'SUSPICIOUS' : 'SAFE';
        confidence = aiRes.confidence;
        redFlags = Array.from(new Set([...local.redFlags, ...aiRes.redFlags])).slice(0, 8);
        safetyProtocols = aiRes.safetyProtocols.length > 0 ? aiRes.safetyProtocols : local.safetyProtocols;
        summary = aiRes.summary;
      } else {
        routingPath = 'Hybrid Auto -> Local Fallback (Cloud Unavailable)';
      }
    }
  } else if (routingMode === 'cloud') {
    if (!hasKey) {
      routingPath = 'Cloud AI -> Local Fallback (API Key Missing)';
    } else {
      const localContext = `Host=${local.anatomy.hostname}, TLD=${local.anatomy.tld}, Rules=[${local.rules.map((r) => r.id).join(', ')}]`;
      const aiRes = await analyzeTextWithGemini('url', pii.sanitizedText, localContext, lang);
      if (aiRes) {
        usedCloudAi = true;
        routingPath = 'Cloud AI -> Gemini 2.5 Flash (Sanitized)';
        threatScore = aiRes.threatScore;
        verdict = aiRes.verdict;
        confidence = aiRes.confidence;
        redFlags = aiRes.redFlags.length > 0 ? aiRes.redFlags : local.redFlags;
        safetyProtocols = aiRes.safetyProtocols.length > 0 ? aiRes.safetyProtocols : local.safetyProtocols;
        summary = aiRes.summary;
      } else {
        routingPath = 'Cloud AI -> Local Fallback (Network/API Error)';
      }
    }
  }

  const latencyMs = Math.max(4, Math.round(performance.now() - start));

  return {
    id: makeId(),
    timestamp: new Date().toISOString(),
    scannerType: 'url',
    threatScore,
    verdict,
    confidence,
    latencyMs,
    piiMaskedCount: pii.totalMasked,
    piiBreakdown: pii.breakdown,
    redFlags,
    safetyProtocols,
    summary,
    routingPath,
    usedCloudAi,
    urlAnatomy: local.anatomy,
    triggeredRules: local.rules,
    sanitizedPayloadPreview: pii.sanitizedText,
  };
}

export async function executeMessageScan(input: MessageScanInput): Promise<ScanResult> {
  const start = performance.now();
  const { messageText, routingMode, lang } = input;

  const pii = scrubPii(messageText);
  const local = analyzeMessageForensics(messageText, lang);

  let threatScore = local.threatScore;
  let verdict = local.verdict;
  let confidence = local.confidence;
  let redFlags = local.redFlags;
  let safetyProtocols = local.safetyProtocols;
  let summary = local.summary;
  let usedCloudAi = false;
  let routingPath = 'Local Only -> Zero-Network Heuristics';

  const hasKey = isGeminiConfigured();

  if (routingMode === 'hybrid') {
    if (local.threatScore < 25) {
      routingPath = 'Hybrid Auto -> Local Fast-Path (Low Risk)';
    } else if (!hasKey) {
      routingPath = 'Hybrid Auto -> Local Fallback (No API Key)';
    } else {
      const localContext = `Score=${local.threatScore}, Rules=[${local.rules.map((r) => r.id).join(', ')}]`;
      const aiRes = await analyzeTextWithGemini('message', pii.sanitizedText, localContext, lang);
      if (aiRes) {
        usedCloudAi = true;
        routingPath = 'Hybrid Auto -> Escalated to Gemini 2.5 Flash';
        threatScore = Math.round(local.threatScore * 0.4 + aiRes.threatScore * 0.6);
        verdict = threatScore >= 60 ? 'HIGH RISK' : threatScore >= 25 ? 'SUSPICIOUS' : 'SAFE';
        confidence = aiRes.confidence;
        redFlags = Array.from(new Set([...local.redFlags, ...aiRes.redFlags])).slice(0, 8);
        safetyProtocols = aiRes.safetyProtocols.length > 0 ? aiRes.safetyProtocols : local.safetyProtocols;
        summary = aiRes.summary;
      } else {
        routingPath = 'Hybrid Auto -> Local Fallback (Cloud Unavailable)';
      }
    }
  } else if (routingMode === 'cloud') {
    if (!hasKey) {
      routingPath = 'Cloud AI -> Local Fallback (API Key Missing)';
    } else {
      const localContext = `Rules=[${local.rules.map((r) => r.id).join(', ')}]`;
      const aiRes = await analyzeTextWithGemini('message', pii.sanitizedText, localContext, lang);
      if (aiRes) {
        usedCloudAi = true;
        routingPath = 'Cloud AI -> Gemini 2.5 Flash (Sanitized)';
        threatScore = aiRes.threatScore;
        verdict = aiRes.verdict;
        confidence = aiRes.confidence;
        redFlags = aiRes.redFlags.length > 0 ? aiRes.redFlags : local.redFlags;
        safetyProtocols = aiRes.safetyProtocols.length > 0 ? aiRes.safetyProtocols : local.safetyProtocols;
        summary = aiRes.summary;
      } else {
        routingPath = 'Cloud AI -> Local Fallback (Network/API Error)';
      }
    }
  }

  const latencyMs = Math.max(3, Math.round(performance.now() - start));

  return {
    id: makeId(),
    timestamp: new Date().toISOString(),
    scannerType: 'message',
    threatScore,
    verdict,
    confidence,
    latencyMs,
    piiMaskedCount: pii.totalMasked,
    piiBreakdown: pii.breakdown,
    redFlags,
    safetyProtocols,
    summary,
    routingPath,
    usedCloudAi,
    triggeredRules: local.rules,
    sanitizedPayloadPreview: pii.sanitizedText,
  };
}

export async function executeScreenshotScan(input: ScreenshotScanInput): Promise<ScanResult> {
  const start = performance.now();
  const { base64Data, mimeType, fileName, notes = '', routingMode, lang } = input;

  const pii = scrubPii(notes);
  const hasKey = isGeminiConfigured();

  if (routingMode !== 'local' && hasKey) {
    const aiRes = await analyzeScreenshotWithGemini(base64Data, mimeType, pii.sanitizedText, lang);
    if (aiRes) {
      const latencyMs = Math.max(12, Math.round(performance.now() - start));
      return {
        id: makeId(),
        timestamp: new Date().toISOString(),
        scannerType: 'screenshot',
        threatScore: aiRes.threatScore,
        verdict: aiRes.verdict,
        confidence: aiRes.confidence,
        latencyMs,
        piiMaskedCount: pii.totalMasked,
        piiBreakdown: pii.breakdown,
        redFlags: aiRes.redFlags,
        safetyProtocols: aiRes.safetyProtocols,
        summary: aiRes.summary,
        routingPath:
          routingMode === 'cloud'
            ? 'Cloud AI -> Gemini 2.5 Flash Vision'
            : 'Hybrid Auto -> Gemini 2.5 Flash Vision',
        usedCloudAi: true,
        triggeredRules: [
          {
            id: 'VISION_GEMINI_MULTIMODAL',
            category: 'Visual Forensics',
            severity: aiRes.threatScore >= 60 ? 'HIGH' : aiRes.threatScore >= 25 ? 'MEDIUM' : 'LOW',
            weight: aiRes.threatScore,
            description: `Gemini Vision analyzed ${fileName} (${mimeType}).`,
          },
        ],
        sanitizedPayloadPreview: `[IMAGE: ${fileName} | ${mimeType}]\nNotes: ${pii.sanitizedText || '(none)'}`,
      };
    }
  }

  // Graceful local fallback when offline, Local Only mode, or no API key
  const latencyMs = Math.max(4, Math.round(performance.now() - start));
  const fallbackReason =
    routingMode === 'local'
      ? 'Local Only mode active — image kept 100% on-device.'
      : 'VITE_GEMINI_API_KEY not configured or offline — graceful local fallback.';

  return {
    id: makeId(),
    timestamp: new Date().toISOString(),
    scannerType: 'screenshot',
    threatScore: 35,
    verdict: 'SUSPICIOUS',
    confidence: 65,
    latencyMs,
    piiMaskedCount: pii.totalMasked,
    piiBreakdown: pii.breakdown,
    redFlags:
      lang === 'ur'
        ? [
            'Cloud Vision AI offline/disabled hai — screenshot ka deep visual scan nahi ho saka.',
            'Payment receipts mein font mismatch, edited amount, ya ghair-official sender IDs check karein.',
          ]
        : [
            'Cloud Vision AI is offline or unconfigured — deep pixel/UI inspection skipped.',
            'Manually inspect payment receipts for font mismatches, altered timestamps, or mismatched TID/IBAN.',
          ],
    safetyProtocols:
      lang === 'ur'
        ? [
            'Kisi bhi payment screenshot par bharosa karne se pehle apni bank/wallet app mein balance khud verify karein.',
            'Deep visual AI analysis ke liye .env file mein VITE_GEMINI_API_KEY shamil karein.',
          ]
        : [
            'Always verify incoming funds directly inside your official banking or wallet app — never trust screenshots alone.',
            'Add VITE_GEMINI_API_KEY in .env to enable Gemini 2.5 Flash Vision deep inspection.',
          ],
    summary:
      lang === 'ur'
        ? `Local Fallback: Screenshot (${fileName}) device par hi raha. Mukammal visual AI check ke liye Gemini API key darj karein.`
        : `Local Fallback: Screenshot (${fileName}) processed locally without cloud upload. ${fallbackReason}`,
    routingPath:
      routingMode === 'local'
        ? 'Local Only -> On-Device Fallback'
        : 'Hybrid Auto -> Local Vision Fallback (No API Key)',
    usedCloudAi: false,
    triggeredRules: [
      {
        id: 'VISION_LOCAL_FALLBACK',
        category: 'Visual Forensics',
        severity: 'LOW',
        weight: 35,
        description: fallbackReason,
      },
    ],
    sanitizedPayloadPreview: `[IMAGE KEPT LOCAL: ${fileName} | ${mimeType}]\nNotes: ${pii.sanitizedText || '(none)'}`,
  };
}
