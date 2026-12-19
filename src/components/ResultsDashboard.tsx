import {
  AlertOctagon,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  EyeOff,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { useState } from 'react';
import { UI_COPY } from '../data/translations';
import type { Language, ScanResult } from '../types/cyber';
import { ThreatGauge } from './ThreatGauge';
import { UrlAnatomyCard } from './UrlAnatomyCard';

interface ResultsDashboardProps {
  result: ScanResult;
  lang: Language;
}

export function ResultsDashboard({ result, lang }: ResultsDashboardProps) {
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const copy = UI_COPY[lang];

  const verdictBadge =
    result.verdict === 'HIGH RISK'
      ? 'border-red-500/40 bg-red-500/15 text-red-300'
      : result.verdict === 'SUSPICIOUS'
        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
        : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300';

  const VerdictIcon =
    result.verdict === 'HIGH RISK'
      ? AlertOctagon
      : result.verdict === 'SUSPICIOUS'
        ? ShieldAlert
        : ShieldCheck;

  return (
    <section className="space-y-4">
      {/* Executive Threat Assessment */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <div className="flex justify-center md:justify-start">
            <ThreatGauge score={result.threatScore} />
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-bold tracking-wider ${verdictBadge}`}
                >
                  <VerdictIcon className="h-3.5 w-3.5" />
                  {result.verdict}
                </span>
                <span className="font-mono text-xs text-slate-400">
                  {copy.verdictTitle}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-[#0B0F17] px-2.5 py-1 font-mono text-[11px] text-cyan-300">
                <Cpu className="h-3 w-3" />
                {result.routingPath}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-slate-200">{result.summary}</p>

            {/* Telemetry Metrics Row */}
            <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3 py-2">
                <div className="text-[11px] text-slate-400">{copy.confidence}</div>
                <div className="font-mono text-sm font-semibold text-slate-100">
                  {result.confidence}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3 py-2">
                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Clock className="h-3 w-3" />
                  {copy.latency}
                </div>
                <div className="font-mono text-sm font-semibold text-cyan-300">
                  {result.latencyMs} ms
                </div>
              </div>
              <div className="rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3 py-2">
                <div className="text-[11px] text-slate-400">{copy.redFlagsCount}</div>
                <div className="font-mono text-sm font-semibold text-amber-300">
                  {result.redFlags.length}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3 py-2">
                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <EyeOff className="h-3 w-3 text-emerald-400" />
                  {copy.piiMaskedCount}
                </div>
                <div className="font-mono text-sm font-semibold text-emerald-300">
                  {result.piiMaskedCount}{' '}
                  {result.piiBreakdown.length > 0 && (
                    <span className="text-[10px] font-normal text-slate-400">
                      ({result.piiBreakdown.map((b) => `${b.count} ${b.type}`).join(', ')})
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Domain & URL Anatomy Card (for URL scans) */}
      {result.urlAnatomy && <UrlAnatomyCard anatomy={result.urlAnatomy} lang={lang} />}

      {/* Red Flags & Safety Protocols */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Detected Red Flags */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
            <ShieldAlert className="h-4 w-4 text-red-400" />
            {copy.detectedFlagsTitle}
          </h3>
          {result.redFlags.length > 0 ? (
            <ul className="space-y-2">
              {result.redFlags.map((flag, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs leading-relaxed text-slate-200"
                >
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2.5 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{copy.noFlagsText}</span>
            </div>
          )}
        </div>

        {/* Actionable Safety Protocols */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-200">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            {copy.safetyProtocolsTitle}
          </h3>
          <ul className="space-y-2">
            {result.safetyProtocols.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs leading-relaxed text-slate-200"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Collapsible Deep Forensics & Raw Telemetry Drawer */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
        <button
          type="button"
          onClick={() => setTelemetryOpen((prev) => !prev)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-slate-800/40"
        >
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-cyan-400" />
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              {copy.telemetryToggle}
            </span>
            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
              {result.id}
            </span>
          </div>
          {telemetryOpen ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {telemetryOpen && (
          <div className="space-y-4 border-t border-slate-800 bg-[#0B0F17] p-5 font-mono text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 text-[10px] uppercase tracking-wider text-slate-500">
                  Routing Engine Path
                </div>
                <div className="rounded border border-slate-800 bg-[#111827] px-3 py-2 text-cyan-300">
                  {result.routingPath} (Cloud AI: {result.usedCloudAi ? 'YES' : 'NO'})
                </div>
              </div>
              <div>
                <div className="mb-1 text-[10px] uppercase tracking-wider text-slate-500">
                  Timestamp (UTC)
                </div>
                <div className="rounded border border-slate-800 bg-[#111827] px-3 py-2 text-slate-300">
                  {result.timestamp}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                Triggered Heuristic Rules ({result.triggeredRules.length})
              </div>
              {result.triggeredRules.length > 0 ? (
                <div className="space-y-1.5">
                  {result.triggeredRules.map((rule) => (
                    <div
                      key={rule.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-[#111827] px-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-cyan-300">
                          {rule.id}
                        </span>
                        <span className="text-slate-300">{rule.description}</span>
                      </div>
                      <span className="text-[10px] text-amber-300">
                        {rule.severity} (+{rule.weight})
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded border border-slate-800 bg-[#111827] px-3 py-2 text-slate-400">
                  None
                </div>
              )}
            </div>

            {result.urlAnatomy && (
              <div>
                <div className="mb-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                  Parsed URL Components
                </div>
                <pre className="overflow-x-auto rounded border border-slate-800 bg-[#111827] p-3 text-[11px] text-slate-300">
                  {JSON.stringify(result.urlAnatomy, null, 2)}
                </pre>
              </div>
            )}

            <div>
              <div className="mb-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                Sanitized Payload Preview (Post-PII Scrubber)
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap rounded border border-slate-800 bg-[#111827] p-3 text-[11px] text-emerald-300">
                {result.sanitizedPayloadPreview}
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
