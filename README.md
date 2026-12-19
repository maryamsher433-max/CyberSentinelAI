# CyberSentinel AI

**CyberSentinel AI** is a Dark-Mode Cyber Defense OS built with React, TypeScript, Vite, and Tailwind CSS for real-time **Website URL**, **Scam Message**, and **Screenshot** threat detection.

## Key Features

### 1. Website Link Scanner (Primary Forensic Engine)
Multi-layer deterministic URL forensic inspection:
- **Protocol & Transport Check:** Flags unencrypted `http://` vs `https://`.
- **Host & Identity Checks:** Detects raw IPv4/IPv6 URLs, URL shorteners (`bit.ly`, `tinyurl.com`, etc.), and `@` userinfo tricks.
- **TLD Reputation:** Evaluates high-risk disposable TLDs (`.xyz`, `.top`, `.click`, `.loan`, `.zip`, `.gq`, etc.).
- **Lookalike & Typosquatting Detection:** Identifies brand impersonation and homoglyph tricks (e.g., `paypa1`, `micros0ft`, `easypaisa-verify`, `jazzcash-claim`, `secure-hbl-kyc-verify`, `binance-claim-bonus`).
- **Obfuscation & Redirects:** Flags excessive subdomain nesting, encoded redirects (`%2f`, `redirect=`), and high-risk path keywords (`login`, `verify`, `kyc`, `wallet`, `claim`, `urgent`, `update-bank`).
- **Domain & URL Anatomy Card:** Displays structured Protocol, Hostname/Domain, TLD Risk, and Path & Query Flags alongside the Threat Score.

### 2. SMS / Message & Screenshot Scanners
- **SMS / Message Scanner:** Detects OTP theft attempts, fake bank/wallet suspension alerts, parcel delivery scams, prize/airdrop baits, urgency manipulation, and embedded phishing URLs.
- **Screenshot Visual Scanner:** Drag-and-drop image upload with live preview and Gemini 2.5 Flash Vision analysis (with a graceful on-device fallback when offline or unconfigured).

### 3. Privacy-First Client-Side PII Scrubber
Before any payload is escalated to Cloud AI, sensitive PII is automatically detected and masked locally in the browser:
- Pakistani CNIC / 13-digit National IDs (`[REDACTED_CNIC]`)
- Bank / Card / IBAN numbers (`[REDACTED_CARD_BANK]`)
- Email addresses (`[REDACTED_EMAIL]`)
- Phone numbers (`[REDACTED_PHONE]`)
- 4–6 digit OTP codes (`[REDACTED_OTP]`)

### 4. Hybrid AI Routing Engine
- **Hybrid Auto:** Runs instant deterministic local heuristics first; escalates ambiguous or medium/high-risk sanitized payloads to `gemini-2.5-flash` when `VITE_GEMINI_API_KEY` is configured, with seamless local fallback.
- **Cloud AI:** Sends sanitized payloads directly to `gemini-2.5-flash` (with automatic local fallback if the key is missing or offline).
- **Local Only:** 100% client-side, zero-network heuristic scan.

### 5. Bilingual Support & Deep Telemetry
- Instant **English / Roman Urdu** UI and verdict toggle.
- Collapsible **Deep Forensics & Raw Telemetry** drawer with parsed URL anatomy, triggered heuristic rules, routing path, and post-PII sanitized payload preview.

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Gemini API Key (Optional — app works offline in Local/Hybrid fallback mode without it):**
   Copy `.env.example` to `.env` (or edit the existing `.env`) and add your key:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## Vercel Deployment

This repository includes `vercel.json` with SPA rewrites (`/(.*) -> /index.html`) so client-side routes never 404.

1. Push this project to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. Add `VITE_GEMINI_API_KEY` in Vercel **Project Settings -> Environment Variables** (optional for Cloud/Hybrid AI).
5. Click **Deploy**.

## License

MIT License — see [LICENSE](./LICENSE).
