import type { Language } from '../types/cyber';

export const UI_COPY: Record<
  Language,
  {
    subtitle: string;
    piiBadge: string;
    routingLabel: string;
    langLabel: string;
    tabs: { url: string; message: string; screenshot: string };
    presetsTitle: string;
    urlLabel: string;
    urlPlaceholder: string;
    pageTextToggle: string;
    pageTextPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    screenshotLabel: string;
    screenshotDrop: string;
    screenshotNotesPlaceholder: string;
    scanButton: string;
    scanningButton: string;
    clearButton: string;
    anatomyTitle: string;
    protocol: string;
    hostname: string;
    tldRisk: string;
    pathFlags: string;
    verdictTitle: string;
    confidence: string;
    latency: string;
    redFlagsCount: string;
    piiMaskedCount: string;
    detectedFlagsTitle: string;
    safetyProtocolsTitle: string;
    noFlagsText: string;
    telemetryToggle: string;
    emptyStateTitle: string;
    emptyStateDesc: string;
  }
> = {
  en: {
    subtitle: 'CYBER DEFENSE OS // REAL-TIME THREAT TELEMETRY',
    piiBadge: 'Privacy-First PII Masking: Active',
    routingLabel: 'Routing',
    langLabel: 'Lang',
    tabs: {
      url: 'Website Link Scanner',
      message: 'SMS / Message Scanner',
      screenshot: 'Screenshot Visual Scanner',
    },
    presetsTitle: 'Quick Threat Simulation Presets',
    urlLabel: 'Target Website URL',
    urlPlaceholder: 'https://example.com/login or paste suspicious link...',
    pageTextToggle: 'Optional: Paste suspicious page text or claims',
    pageTextPlaceholder: 'Paste any text, login prompt, or urgent claim shown on the webpage...',
    messageLabel: 'Suspicious SMS, WhatsApp, or Email Content',
    messagePlaceholder: 'Paste the suspicious message here (phone numbers, CNICs, OTPs, and cards are masked locally)...',
    screenshotLabel: 'Upload Suspicious Payment, Chat, or Website Screenshot',
    screenshotDrop: 'Drag & drop screenshot here, or click to browse (PNG, JPG, WEBP)',
    screenshotNotesPlaceholder: 'Optional context (e.g. "Seller sent this Easypaisa receipt")...',
    scanButton: 'Run Forensic Scan',
    scanningButton: 'Analyzing Telemetry...',
    clearButton: 'Reset',
    anatomyTitle: 'Domain & URL Anatomy',
    protocol: 'Protocol',
    hostname: 'Hostname / Domain',
    tldRisk: 'TLD Risk',
    pathFlags: 'Path & Query Flags',
    verdictTitle: 'Executive Threat Assessment',
    confidence: 'Confidence',
    latency: 'Latency',
    redFlagsCount: 'Red Flags',
    piiMaskedCount: 'PII Masked',
    detectedFlagsTitle: 'Detected Red Flags',
    safetyProtocolsTitle: 'Actionable Safety Protocols',
    noFlagsText: 'No malicious indicators triggered.',
    telemetryToggle: 'Deep Forensics & Raw Telemetry',
    emptyStateTitle: 'Cyber Defense Engine Standby',
    emptyStateDesc:
      'Enter a website URL, paste a suspicious message, upload a screenshot, or launch one of the 4 threat presets above.',
  },
  ur: {
    subtitle: 'CYBER DEFENSE OS // LIVE KHATRA AUR SCAM DETECTION',
    piiBadge: 'Privacy-First PII Masking: Active',
    routingLabel: 'Routing',
    langLabel: 'Zaban',
    tabs: {
      url: 'Website Link Scanner',
      message: 'SMS / Message Scanner',
      screenshot: 'Screenshot Visual Scanner',
    },
    presetsTitle: 'Fori Test Presets (1-Click)',
    urlLabel: 'Website Link (URL) Darj Karein',
    urlPlaceholder: 'https://example.com ya mashkook link yahan paste karein...',
    pageTextToggle: 'Optional: Website par likha mashkook text paste karein',
    pageTextPlaceholder: 'Agar website par koi urgent claim ya login message hai to yahan paste karein...',
    messageLabel: 'Mashkook SMS, WhatsApp ya Email Message',
    messagePlaceholder: 'Mashkook message yahan paste karein (Phone, CNIC, OTP aur Card numbers khud-ba-khud mask ho jayenge)...',
    screenshotLabel: 'Mashkook Payment, Chat ya Website Screenshot Upload Karein',
    screenshotDrop: 'Screenshot yahan drag & drop karein ya file select karein (PNG, JPG, WEBP)',
    screenshotNotesPlaceholder: 'Optional wazahat (maslan: "Buyer ne yeh Easypaisa receipt bheji")...',
    scanButton: 'Forensic Scan Chalayein',
    scanningButton: 'Tajziya Jari Hai...',
    clearButton: 'Saaf Karein',
    anatomyTitle: 'Domain aur URL Anatomy',
    protocol: 'Protocol',
    hostname: 'Hostname / Domain',
    tldRisk: 'TLD Khatra',
    pathFlags: 'Path & Query Flags',
    verdictTitle: 'Executive Threat Assessment',
    confidence: 'Yaqeen',
    latency: 'Raftaar',
    redFlagsCount: 'Red Flags',
    piiMaskedCount: 'PII Masked',
    detectedFlagsTitle: 'Pakray Gaye Red Flags',
    safetyProtocolsTitle: 'Hifazati Iqdamat (Safety Protocols)',
    noFlagsText: 'Koi khatarnak nishani nahi mili.',
    telemetryToggle: 'Deep Forensics aur Raw Telemetry',
    emptyStateTitle: 'Cyber Defense Engine Tayyar Hai',
    emptyStateDesc:
      'Koi website link, mashkook message, ya screenshot daalein, ya upar diye gaye 4 test presets mein se kisi ek par click karein.',
  },
};
