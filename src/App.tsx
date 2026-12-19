import {
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Link2,
  Loader2,
  MessageSquareWarning,
  RotateCcw,
  ScanSearch,
  Shield,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { type ChangeEvent, type DragEvent, type FormEvent, useState } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { ResultsDashboard } from './components/ResultsDashboard';
import { TEST_PRESETS } from './data/presets';
import { UI_COPY } from './data/translations';
import type {
  Language,
  RoutingMode,
  ScannerTab,
  ScanResult,
  TestPreset,
} from './types/cyber';
import { isGeminiConfigured } from './utils/geminiClient';
import {
  executeMessageScan,
  executeScreenshotScan,
  executeUrlScan,
} from './utils/routingEngine';

export function App() {
  const [activeTab, setActiveTab] = useState<ScannerTab>('url');
  const [routingMode, setRoutingMode] = useState<RoutingMode>('hybrid');
  const [lang, setLang] = useState<Language>('en');

  // Tab 1: Website URL Scanner state
  const [urlInput, setUrlInput] = useState('');
  const [pageText, setPageText] = useState('');
  const [showPageText, setShowPageText] = useState(false);

  // Tab 2: SMS / Message Scanner state
  const [messageInput, setMessageInput] = useState('');

  // Tab 3: Screenshot Visual Scanner state
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/png');
  const [imageName, setImageName] = useState<string>('');
  const [screenshotNotes, setScreenshotNotes] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);

  const copy = UI_COPY[lang];
  const hasApiKey = isGeminiConfigured();

  const canSubmit =
    (activeTab === 'url' && urlInput.trim().length > 0) ||
    (activeTab === 'message' && messageInput.trim().length > 0) ||
    (activeTab === 'screenshot' && Boolean(imageBase64));

  const handleScan = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!canSubmit || isScanning) return;

    setIsScanning(true);
    try {
      if (activeTab === 'url') {
        const res = await executeUrlScan({
          url: urlInput,
          pageText,
          routingMode,
          lang,
        });
        setResult(res);
      } else if (activeTab === 'message') {
        const res = await executeMessageScan({
          messageText: messageInput,
          routingMode,
          lang,
        });
        setResult(res);
      } else if (activeTab === 'screenshot' && imageBase64) {
        const res = await executeScreenshotScan({
          base64Data: imageBase64,
          mimeType: imageMime,
          fileName: imageName,
          notes: screenshotNotes,
          routingMode,
          lang,
        });
        setResult(res);
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handlePresetClick = async (preset: TestPreset) => {
    setActiveTab(preset.tab);
    setIsScanning(true);
    try {
      if (preset.tab === 'url' && preset.url) {
        setUrlInput(preset.url);
        setPageText(preset.pageText ?? '');
        setShowPageText(Boolean(preset.pageText));
        const res = await executeUrlScan({
          url: preset.url,
          pageText: preset.pageText ?? '',
          routingMode,
          lang,
        });
        setResult(res);
      } else if (preset.tab === 'message' && preset.messageText) {
        setMessageInput(preset.messageText);
        const res = await executeMessageScan({
          messageText: preset.messageText,
          routingMode,
          lang,
        });
        setResult(res);
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handleReset = () => {
    setUrlInput('');
    setPageText('');
    setMessageInput('');
    setImagePreview(null);
    setImageBase64(null);
    setImageName('');
    setScreenshotNotes('');
    setResult(null);
  };

  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setImageMime(file.type);
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setImagePreview(dataUrl);
      const base64 = dataUrl.split(',')[1] ?? '';
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processImageFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processImageFile(file);
  };

  const presetBadgeColor = (badge: TestPreset['badge']) => {
    if (badge === 'SAFE') return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
    if (badge === 'CRYPTO') return 'border-amber-500/40 bg-amber-500/10 text-amber-300';
    return 'border-red-500/40 bg-red-500/10 text-red-300';
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100">
      <HeaderBar
        routingMode={routingMode}
        onRoutingChange={setRoutingMode}
        lang={lang}
        onLangChange={setLang}
        hasApiKey={hasApiKey}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {/* 4 One-Click Test Presets */}
        <section className="rounded-xl border border-slate-800/90 bg-[#111827]/70 p-4">
          <div className="mb-2.5 flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              {copy.presetsTitle}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {TEST_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset)}
                className="group flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2.5 text-left transition-all hover:border-cyan-500/40 hover:bg-slate-900"
              >
                <span className="truncate text-xs font-medium text-slate-200 group-hover:text-cyan-200">
                  {lang === 'ur' ? preset.labelUr : preset.labelEn}
                </span>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${presetBadgeColor(
                    preset.badge
                  )}`}
                >
                  {preset.badge}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Scanner Control Panel */}
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
          {/* 3 Scanner Mode Tabs */}
          <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-800 pb-4">
            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === 'url'
                  ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40'
                  : 'bg-[#0B0F17] text-slate-400 hover:text-slate-200'
              }`}
            >
              <Link2 className="h-4 w-4" />
              {copy.tabs.url}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('message')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === 'message'
                  ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40'
                  : 'bg-[#0B0F17] text-slate-400 hover:text-slate-200'
              }`}
            >
              <MessageSquareWarning className="h-4 w-4" />
              {copy.tabs.message}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('screenshot')}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === 'screenshot'
                  ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40'
                  : 'bg-[#0B0F17] text-slate-400 hover:text-slate-200'
              }`}
            >
              <ImageIcon className="h-4 w-4" />
              {copy.tabs.screenshot}
            </button>
          </div>

          <form onSubmit={handleScan} className="space-y-4">
            {/* TAB 1: Website Link Scanner */}
            {activeTab === 'url' && (
              <div className="space-y-3">
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                  {copy.urlLabel}
                </label>
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder={copy.urlPlaceholder}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#0B0F17] px-4 py-3 font-mono text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                />

                <div>
                  <button
                    type="button"
                    onClick={() => setShowPageText((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300"
                  >
                    {showPageText ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                    {copy.pageTextToggle}
                  </button>

                  {showPageText && (
                    <textarea
                      rows={3}
                      value={pageText}
                      onChange={(e) => setPageText(e.target.value)}
                      placeholder={copy.pageTextPlaceholder}
                      className="mt-2 w-full rounded-lg border border-slate-700/80 bg-[#0B0F17] px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                    />
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: SMS / Message Scanner */}
            {activeTab === 'message' && (
              <div className="space-y-2">
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                  {copy.messageLabel}
                </label>
                <textarea
                  rows={4}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder={copy.messagePlaceholder}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#0B0F17] px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                />
              </div>
            )}

            {/* TAB 3: Screenshot Visual Scanner */}
            {activeTab === 'screenshot' && (
              <div className="space-y-3">
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                  {copy.screenshotLabel}
                </label>
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-colors ${
                    isDragging
                      ? 'border-cyan-400 bg-cyan-500/10'
                      : 'border-slate-700 bg-[#0B0F17] hover:border-slate-600'
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {imagePreview ? (
                    <div className="flex flex-col items-center gap-3">
                      <img
                        src={imagePreview}
                        alt="Uploaded screenshot preview"
                        className="max-h-56 rounded-lg border border-slate-700 object-contain"
                      />
                      <span className="font-mono text-xs text-cyan-300">{imageName}</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-center">
                      <UploadCloud className="h-8 w-8 text-cyan-400" />
                      <p className="text-sm text-slate-300">{copy.screenshotDrop}</p>
                    </div>
                  )}
                </label>

                <input
                  type="text"
                  value={screenshotNotes}
                  onChange={(e) => setScreenshotNotes(e.target.value)}
                  placeholder={copy.screenshotNotesPlaceholder}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#0B0F17] px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                disabled={!canSubmit || isScanning}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.25)] transition-all hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isScanning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {copy.scanningButton}
                  </>
                ) : (
                  <>
                    <ScanSearch className="h-4 w-4" />
                    {copy.scanButton}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {copy.clearButton}
              </button>
            </div>
          </form>
        </section>

        {/* Results Dashboard or Standby State */}
        {result ? (
          <ResultsDashboard result={result} lang={lang} />
        ) : (
          <section className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#111827]/40 px-6 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-slate-800 bg-[#0B0F17]">
              <Shield className="h-6 w-6 text-cyan-400/80" />
            </div>
            <h3 className="text-sm font-semibold text-slate-200">{copy.emptyStateTitle}</h3>
            <p className="mt-1 max-w-lg text-xs leading-relaxed text-slate-400">
              {copy.emptyStateDesc}
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
