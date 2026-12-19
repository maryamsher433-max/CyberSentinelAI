import type { TestPreset } from '../types/cyber';

export const TEST_PRESETS: TestPreset[] = [
  {
    id: 'preset-hbl-kyc',
    labelEn: 'Fake Bank KYC Phishing URL',
    labelUr: 'Fake Bank KYC Phishing Link',
    badge: 'PHISHING',
    tab: 'url',
    url: 'http://secure-hbl-kyc-verify.xyz/login?redirect=true',
    pageText: 'URGENT: Your HBL account KYC has expired. Enter your CNIC, ATM PIN, and OTP to prevent suspension.',
  },
  {
    id: 'preset-crypto-airdrop',
    labelEn: 'Crypto Airdrop Lookalike Link',
    labelUr: 'Crypto Airdrop Lookalike Link',
    badge: 'CRYPTO',
    tab: 'url',
    url: 'https://binance-claim-bonus.top/wallet-connect',
    pageText: 'Claim 500 USDT exclusive airdrop! Connect your MetaMask wallet and sign to verify.',
  },
  {
    id: 'preset-parcel-sms',
    labelEn: 'Urgent Parcel Delivery SMS Scam',
    labelUr: 'Urgent Parcel Delivery SMS Scam',
    badge: 'SMS SCAM',
    tab: 'message',
    messageText:
      'URGENT: Your TCS parcel is held at customs due to incomplete address. Pay Rs. 350 fee within 2 hours at http://tcs-parcel-verify.click/pay or call +92 300 5551234. Confirm OTP 482910.',
  },
  {
    id: 'preset-google-safe',
    labelEn: 'Legitimate Official Website',
    labelUr: 'Asli Mehfooz Website (Google)',
    badge: 'SAFE',
    tab: 'url',
    url: 'https://www.google.com',
    pageText: '',
  },
];
