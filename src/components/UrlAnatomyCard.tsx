import { AlertTriangle, Globe, Lock, ShieldAlert, Unlock } from 'lucide-react';
import { UI_COPY } from '../data/translations';
import type { Language, UrlAnatomy } from '../types/cyber';

interface UrlAnatomyCardProps {
  anatomy: UrlAnatomy;
  lang: Language;
}

export function UrlAnatomyCard({ anatomy, lang }: UrlAnatomyCardProps) {
  const copy = UI_COPY[lang];

  const tldBadgeStyle =
    anatomy.tldRisk === 'HIGH'
      ? 'border-red-500/40 bg-red-500/10 text-red-300'
      : anatomy.tldRisk === 'ELEVATED'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-semibold tracking-wide text-slate-200">
            {copy.anatomyTitle}
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {anatomy.lookalikeTarget && (
            <span className="rounded border border-red-500/40 bg-red-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-red-300">
              IMPERSONATING: {anatomy.lookalikeTarget.toUpperCase()}
            </span>
          )}
          {anatomy.isIpAddress && (
            <span className="rounded border border-red-500/40 bg-red-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-red-300">
              RAW IP HOST
            </span>
          )}
          {anatomy.isShortener && (
            <span className="rounded border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-300">
              URL SHORTENER
            </span>
          )}
          {anatomy.hasAtSymbolTrick && (
            <span className="rounded border border-red-500/40 bg-red-500/15 px-2 py-0.5 font-mono text-[11px] font-medium text-red-300">
              @ TRICK
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Protocol */}
        <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3">
          <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {copy.protocol}
          </div>
          <div className="flex items-center gap-1.5 font-mono text-sm font-semibold">
            {anatomy.isHttps ? (
              <>
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">{anatomy.protocol}</span>
              </>
            ) : (
              <>
                <Unlock className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-amber-300">{anatomy.protocol} (Insecure)</span>
              </>
            )}
          </div>
        </div>

        {/* Hostname */}
        <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3">
          <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {copy.hostname}
          </div>
          <div className="truncate font-mono text-sm font-semibold text-slate-100" title={anatomy.hostname}>
            {anatomy.hostname || 'N/A'}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-slate-500">
            Subdomains: {anatomy.subdomainCount}
          </div>
        </div>

        {/* TLD Risk */}
        <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3">
          <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {copy.tldRisk}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold text-slate-100">{anatomy.tld}</span>
            <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${tldBadgeStyle}`}>
              {anatomy.tldRisk}
            </span>
          </div>
        </div>

        {/* Path & Query Flags */}
        <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3">
          <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {copy.pathFlags}
          </div>
          {anatomy.pathFlags.length > 0 || anatomy.hasEncodedRedirect ? (
            <div className="flex flex-wrap gap-1">
              {anatomy.pathFlags.slice(0, 4).map((flag) => (
                <span
                  key={flag}
                  className="inline-flex items-center gap-1 rounded bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] text-red-300"
                >
                  <AlertTriangle className="h-2.5 w-2.5" />
                  {flag}
                </span>
              ))}
              {anatomy.hasEncodedRedirect && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                  <ShieldAlert className="h-2.5 w-2.5" />
                  redirect
                </span>
              )}
            </div>
          ) : (
            <div className="font-mono text-xs text-emerald-400">Clean / No flags</div>
          )}
        </div>
      </div>
    </div>
  );
}
