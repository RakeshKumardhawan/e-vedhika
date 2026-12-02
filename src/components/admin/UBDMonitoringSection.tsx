import React, { useState } from 'react';
import { RefreshCw, Maximize2, Minimize2, ExternalLink, Monitor, Loader2 } from 'lucide-react';

interface UBDMonitoringSectionProps {
  addToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const UBD_ADMIN_URL = 'https://rakeshkumardhawan.github.io/UBDTOOLS/admin/';

export function UBDMonitoringSection({ addToast }: UBDMonitoringSectionProps) {
  const [reloadKey, setReloadKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleRefresh = () => {
    setIsLoading(true);
    setReloadKey((k) => k + 1);
    if (addToast) addToast('Refreshing UBD Tools Admin Portal...', 'info');
  };

  return (
    <div
      className={`${
        isFullscreen
          ? 'fixed inset-0 z-[12000] bg-slate-950 p-3 flex flex-col'
          : 'bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col'
      }`}
    >
      {/* Top Toolbar */}
      <div
        className={`px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b ${
          isFullscreen
            ? 'bg-slate-900 border-slate-800 text-white rounded-t-2xl'
            : 'bg-slate-900 border-slate-800 text-white'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-400/30 flex items-center justify-center text-cyan-300 shrink-0">
            <Monitor size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black tracking-tight truncate">
              UBD Tools Admin Portal
            </h2>
            <p className="text-[11px] text-slate-300 font-mono truncate">
              {UBD_ADMIN_URL}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-white/15"
            title="Refresh Portal"
          >
            <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-white/15"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>

          <a
            href={UBD_ADMIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
          >
            <ExternalLink size={13} />
            <span>Open New Tab</span>
          </a>
        </div>
      </div>

      {/* Embedded UBDTOOLS Admin Portal */}
      <div className={`relative w-full bg-slate-50 ${isFullscreen ? 'flex-1 rounded-b-2xl overflow-hidden' : 'h-[78vh] min-h-[600px]'}`}>
        {isLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/5 backdrop-blur-[1px] pointer-events-none">
            <Loader2 size={28} className="text-blue-600 animate-spin mb-2" />
            <span className="text-xs font-bold text-slate-600">
              Loading UBD Tools Admin Portal...
            </span>
          </div>
        )}
        <iframe
          key={reloadKey}
          src={UBD_ADMIN_URL}
          title="UBD Tools Admin Portal"
          onLoad={() => setIsLoading(false)}
          className="w-full h-full border-0 bg-white"
          allow="clipboard-read; clipboard-write"
        />
      </div>
    </div>
  );
}

export default UBDMonitoringSection;
