import { GoogleGenAI } from '@google/genai';
import type { Language, RiskVerdict } from '../types/cyber';

export interface GeminiForensicResponse {
  threatScore: number;
  verdict: RiskVerdict;
  confidence: number;
  redFlags: string[];
  safetyProtocols: string[];
  summary: string;
}

export function isGeminiConfigured(): boolean {
  const key = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  return Boolean(key && key.trim().length > 10 && !key.includes('your_gemini_api_key'));
}

function parseJsonResponse(raw: string | undefined): GeminiForensicResponse | null {
  if (!raw) return null;
  try {
    const cleaned = raw.replace(/```json\s*|```/gi, '').trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]) as Partial<GeminiForensicResponse>;

    const score = typeof parsed.threatScore === 'number'
      ? Math.min(100, Math.max(0, Math.round(parsed.threatScore)))
      : 50;

    let verdict: RiskVerdict = 'SUSPICIOUS';
    if (parsed.verdict === 'SAFE' || parsed.verdict === 'SUSPICIOUS' || parsed.verdict === 'HIGH RISK') {
      verdict = parsed.verdict;
    } else if (score >= 60) {
      verdict = 'HIGH RISK';
    } else if (score < 25) {
      verdict = 'SAFE';
    }

    return {
      threatScore: score,
      verdict,
      confidence: typeof parsed.confidence === 'number' ? Math.min(99, Math.max(50, Math.round(parsed.confidence))) : 88,
      redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags.slice(0, 8).map(String) : [],
      safetyProtocols: Array.isArray(parsed.safetyProtocols) ? parsed.safetyProtocols.slice(0, 6).map(String) : [],
      summary: typeof parsed.summary === 'string' ? parsed.summary : 'AI forensic assessment complete.',
    };
  } catch {
    return null;
  }
}

export async function analyzeTextWithGemini(
  kind: 'url' | 'message',
  sanitizedPayload: string,
  localContext: string,
  lang: Language
): Promise<GeminiForensicResponse | null> {
  if (!isGeminiConfigured()) return null;

  try {
    const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY as string });
    const languageInstruction =
      lang === 'ur'
        ? 'Respond with redFlags, safetyProtocols, and summary written in clear Roman Urdu (Pakistani conversational Roman Urdu).'
        : 'Respond with redFlags, safetyProtocols, and summary in concise, professional English.';

    const prompt = `You are CyberSentinel AI, a senior cybersecurity threat analyst.
Analyze the following PII-sanitized ${kind === 'url' ? 'Website URL & page claims' : 'SMS/Chat/Email message'} for phishing, brand impersonation, scam tactics, or social engineering.

Sanitized Input:
${sanitizedPayload}

Local Heuristic Telemetry:
${localContext}

${languageInstruction}
Return ONLY valid JSON matching this exact schema:
{
  "threatScore": <integer 0-100>,
  "verdict": "SAFE" | "SUSPICIOUS" | "HIGH RISK",
  "confidence": <integer 50-99>,
  "redFlags": ["string"],
  "safetyProtocols": ["string"],
  "summary": "1-2 sentence executive summary"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    return parseJsonResponse(response.text);
  } catch {
    return null;
  }
}

export async function analyzeScreenshotWithGemini(
  base64Data: string,
  mimeType: string,
  notes: string,
  lang: Language
): Promise<GeminiForensicResponse | null> {
  if (!isGeminiConfigured()) return null;

  try {
    const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY as string });
    const languageInstruction =
      lang === 'ur'
        ? 'Write redFlags, safetyProtocols, and summary in clear Roman Urdu.'
        : 'Write redFlags, safetyProtocols, and summary in concise, professional English.';

    const prompt = `You are CyberSentinel AI Vision, an expert cybersecurity fraud analyst.
Inspect this screenshot (payment receipt, chat message, or website UI) for signs of tampering, fake bank/wallet receipts, phishing login pages, brand impersonation, or scam manipulation.
User notes (PII-sanitized): ${notes || 'None'}

${languageInstruction}
Return ONLY valid JSON matching this exact schema:
{
  "threatScore": <integer 0-100>,
  "verdict": "SAFE" | "SUSPICIOUS" | "HIGH RISK",
  "confidence": <integer 50-99>,
  "redFlags": ["string"],
  "safetyProtocols": ["string"],
  "summary": "1-2 sentence executive visual forensic summary"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    return parseJsonResponse(response.text);
  } catch {
    return null;
  }
}
