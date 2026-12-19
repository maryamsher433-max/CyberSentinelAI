import { Cpu, Globe, Lock, ShieldCheck } from 'lucide-react';
import { UI_COPY } from '../data/translations';
import type { Language, RoutingMode } from '../types/cyber';

interface HeaderBarProps {
  routingMode: RoutingMode;
  onRoutingChange: (mode: RoutingMode) => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  hasApiKey: boolean;
}

const ROUTING_OPTIONS: Array<{ value: RoutingMode; label: string }> = [
  { value: 'hybrid', label: 'Hybrid Auto' },
  { value: 'cloud', label: 'Cloud AI' },
  { value: 'local', label: 'Local Only' },
];

export function HeaderBar({
  routingMode,
  onRoutingChange,
  lang,
  onLangChange,
  hasApiKey,
}: HeaderBarProps) {
  const copy = UI_COPY[lang];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B0F17]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        {/* Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/10 shadow-[0_0_20px_rgba(6,182,212,0.18)]">
            <ShieldCheck className="h-5 w-5 text-cyan-400" />
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0B0F17]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-slate-100 sm:text-lg">
                CyberSentinel <span className="text-cyan-400">AI</span>
              </h1>
              <span className="hidden rounded border border-slate-700 bg-slate-800/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 sm:inline-block">
                v2.5
              </span>
            </div>
            <p className="font-mono text-[10px] tracking-wider text-slate-400 sm:text-[11px]">
              {copy.subtitle}
            </p>
          </div>
        </div>

        {/* Right Controls: PII Badge, Routing Mode, Language Toggle */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Privacy-First PII Masking Badge */}
          <div
            className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300"
            title="CNIC, phone numbers, emails, bank cards, and OTPs are masked locally before any cloud call"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            <Lock className="h-3 w-3 text-emerald-400" />
            <span className="hidden md:inline">{copy.piiBadge}</span>
            <span className="md:hidden">PII Mask: Active</span>
          </div>

          {/* Routing Mode Selector */}
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#111827] p-1">
            <Cpu className="ml-1.5 mr-0.5 hidden h-3.5 w-3.5 text-slate-400 sm:block" />
            {ROUTING_OPTIONS.map((opt) => {
              const active = routingMode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onRoutingChange(opt.value)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition-all ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
            <span
              className={`ml-1 mr-1.5 h-2 w-2 rounded-full ${
                hasApiKey ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              title={
                hasApiKey
                  ? 'Gemini API Key detected'
                  : 'No VITE_GEMINI_API_KEY detected (Local fallback active)'
              }
            />
          </div>

          {/* Language Toggle */}
          <div className="flex items-center rounded-lg border border-slate-800 bg-[#111827] p-1">
            <Globe className="ml-1.5 mr-1 hidden h-3.5 w-3.5 text-slate-400 sm:block" />
            <button
              type="button"
              onClick={() => onLangChange('en')}
              className={`rounded-md px-2 py-1 text-xs font-medium transition-all ${
                lang === 'en'
                  ? 'bg-slate-700 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLangChange('ur')}
              className={`rounded-md px-2 py-1 text-xs font-medium transition-all ${
                lang === 'ur'
                  ? 'bg-slate-700 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Roman Urdu
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
