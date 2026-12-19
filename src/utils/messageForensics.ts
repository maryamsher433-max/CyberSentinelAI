import type { Language, RiskVerdict, TriggeredRule } from '../types/cyber';
import { analyzeUrlForensics } from './urlForensics';

export interface MessageForensicOutput {
  rules: TriggeredRule[];
  threatScore: number;
  verdict: RiskVerdict;
  confidence: number;
  redFlags: string[];
  safetyProtocols: string[];
  summary: string;
}

const MESSAGE_PATTERNS: Array<{
  id: string;
  category: string;
  severity: TriggeredRule['severity'];
  weight: number;
  regex: RegExp;
  flagEn: string;
  flagUr: string;
}> = [
  {
    id: 'MSG_OTP_THEFT',
    category: 'Credential Harvesting',
    severity: 'CRITICAL',
    weight: 38,
    regex: /\b(share|send|provide|confirm|tell)\b.{0,25}\b(otp|pin|code|cvv|mpin|password)\b|\b(otp|mpin)\b.{0,20}\b(verify|urgent|expire)\b/i,
    flagEn: 'Attempts to harvest OTP, PIN, or secret verification codes.',
    flagUr: 'Message mein OTP, PIN ya secret code mangne ki koshish ki gayi hai.',
  },
  {
    id: 'MSG_BANK_WALLET_IMPERSONATION',
    category: 'Financial Impersonation',
    severity: 'HIGH',
    weight: 30,
    regex: /\b(hbl|meezan|ubl|mcb|alfalah|easypaisa|jazzcash|sadapay|nayapay|state bank|sbp)\b.{0,45}\b(block|suspend|kyc|biometric|verify|update|expire|limit)\b/i,
    flagEn: 'Impersonates a bank or mobile wallet claiming account suspension or KYC expiry.',
    flagUr: 'Bank ya mobile wallet (Easypaisa/JazzCash/HBL) ke naam par account block hone ka dar diya ja raha hai.',
  },
  {
    id: 'MSG_URGENCY_MANIPULATION',
    category: 'Social Engineering',
    severity: 'MEDIUM',
    weight: 22,
    regex: /\b(urgent|immediately|within \d+ (hour|hr|min)|last warning|legal action|account will be closed|act now)\b/i,
    flagEn: 'Uses artificial urgency or fear tactics to force immediate action.',
    flagUr: 'Jaldi faisla karwane ke liye artificial urgency ya dhamki (account band/legal action) istemal ki gayi hai.',
  },
  {
    id: 'MSG_PARCEL_SCAM',
    category: 'Delivery Fraud',
    severity: 'HIGH',
    weight: 28,
    regex: /\b(parcel|package|delivery|shipment|customs|dhl|tcs|leopards|pakistan post)\b.{0,50}\b(held|fee|duty|address|incomplete|re-?schedule|click|verify)\b/i,
    flagEn: 'Matches parcel/delivery scam pattern requesting fee payment or address verification.',
    flagUr: 'Parcel/delivery scam ka pattern paya gaya hai (customs fee ya address update ka bahana).',
  },
  {
    id: 'MSG_PRIZE_LOTTERY_AIRDROP',
    category: 'Reward Bait',
    severity: 'HIGH',
    weight: 30,
    regex: /\b(won|winner|prize|lottery|lucky draw|benazir|ehsaas|jeeto|airdrop|claim reward|free usdt|bonus)\b/i,
    flagEn: 'Contains unsolicited prize, lottery, or crypto airdrop bait.',
    flagUr: 'Muft inaam, lottery, ya crypto airdrop ka lalach diya ja raha hai.',
  },
];

export function analyzeMessageForensics(
  rawMessage: string,
  lang: Language = 'en'
): MessageForensicOutput {
  const rules: TriggeredRule[] = [];
  const redFlags: string[] = [];

  for (const pattern of MESSAGE_PATTERNS) {
    if (pattern.regex.test(rawMessage)) {
      rules.push({
        id: pattern.id,
        category: pattern.category,
        severity: pattern.severity,
        weight: pattern.weight,
        description: pattern.flagEn,
      });
      redFlags.push(lang === 'ur' ? pattern.flagUr : pattern.flagEn);
    }
  }

  // Extract any embedded URLs and run URL forensics on them
  const urlMatches = rawMessage.match(/https?:\/\/[^\s]+|(?:www\.)[^\s]+/gi) ?? [];
  for (const embeddedUrl of urlMatches.slice(0, 2)) {
    const urlRes = analyzeUrlForensics(embeddedUrl, '', lang);
    if (urlRes.threatScore >= 25) {
      rules.push({
        id: 'MSG_EMBEDDED_PHISHING_URL',
        category: 'Embedded Link',
        severity: urlRes.threatScore >= 60 ? 'CRITICAL' : 'HIGH',
        weight: Math.min(35, Math.round(urlRes.threatScore * 0.5)),
        description: `Embedded suspicious URL (${urlRes.anatomy.hostname}) scored ${urlRes.threatScore}/100.`,
      });
      redFlags.push(
        lang === 'ur'
          ? `Message mein mashkook link (${urlRes.anatomy.hostname}) shamil hai.`
          : `Contains suspicious embedded link (${urlRes.anatomy.hostname}).`
      );
    }
  }

  const threatScore = Math.min(
    100,
    rules.reduce((acc, r) => acc + r.weight, 0)
  );

  let verdict: RiskVerdict = 'SAFE';
  if (threatScore >= 60) verdict = 'HIGH RISK';
  else if (threatScore >= 25) verdict = 'SUSPICIOUS';

  const confidence =
    verdict === 'HIGH RISK' ? 92 : verdict === 'SUSPICIOUS' ? 78 : 80;

  const safetyProtocols =
    verdict === 'HIGH RISK'
      ? lang === 'ur'
        ? [
            'Kisi bhi haal mein OTP, PIN ya password share na karein — bank kabhi OTP nahi mangta.',
            'Message mein diye gaye link par click na karein aur sender ko block karein.',
            'Tasdeeq ke liye bank ki official helpline (card ke peeche likha number) par call karein.',
          ]
        : [
            'Never share OTPs, PINs, or passwords — legitimate banks never ask for them.',
            'Do not tap any links in this message; block and report the sender.',
            'Verify any claim by calling the official helpline on the back of your bank card.',
          ]
      : verdict === 'SUSPICIOUS'
        ? lang === 'ur'
          ? [
              'Sender ki identity official app ya helpline se confirm karein.',
              'Ghair-tasdeeq shuda links par apni zaati maloomat darj na karein.',
            ]
          : [
              'Confirm the sender via an independent official channel before taking action.',
              'Do not reply with personal or financial details.',
            ]
        : lang === 'ur'
          ? ['Message mein koi wazeh scam nishani nahi mili, phir bhi anjaan links se mohtat rahein.']
          : ['No obvious scam indicators found, though you should still avoid unexpected links.'];

  const summary =
    verdict === 'HIGH RISK'
      ? lang === 'ur'
        ? 'Khatra: Yeh message social engineering ya financial scam ke wazeh nishanat rakhta hai.'
        : 'High-risk social engineering / scam patterns detected in message.'
      : verdict === 'SUSPICIOUS'
        ? lang === 'ur'
          ? 'Ehtiyat: Is message mein kuch mashkook nishanat paye gaye hain.'
          : 'Suspicious wording or embedded link detected; verify independently.'
        : lang === 'ur'
          ? 'Mehfooz: Is message mein koi wazeh scam pattern nahi mila.'
          : 'No clear scam indicators detected in the message text.';

  return {
    rules,
    threatScore,
    verdict,
    confidence,
    redFlags,
    safetyProtocols,
    summary,
  };
}
