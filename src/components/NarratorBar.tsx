import { Pause, Play, Square, Volume2 } from 'lucide-react';

interface NarratorBarProps {
  status: 'idle' | 'playing' | 'paused';
  rate: number;
  notice: string | null;
  onPlay: () => void;
  onTogglePause: () => void;
  onStop: () => void;
  onRateChange: (rate: number) => void;
  onDismissNotice: () => void;
}

const RATES = [0.85, 1.0, 1.2, 1.4];

export function NarratorBar({
  status,
  rate,
  notice,
  onPlay,
  onTogglePause,
  onStop,
  onRateChange,
  onDismissNotice,
}: NarratorBarProps) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {status === 'idle' ? (
          <button
            type="button"
            onClick={onPlay}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            Bacakan Soal
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onTogglePause}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {status === 'playing' ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Jeda
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  Lanjutkan
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" aria-hidden="true" />
              Berhenti
            </button>
          </>
        )}

        <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 ml-auto sm:ml-0">
          <span className="whitespace-nowrap">Kecepatan</span>
          <select
            aria-label="Kecepatan baca narator"
            value={rate}
            onChange={(e) => onRateChange(Number(e.target.value))}
            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-mono-tabular text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
          >
            {RATES.map((r) => (
              <option key={r} value={r}>
                {r.toFixed(2).replace(/0$/, '')}×
              </option>
            ))}
          </select>
        </label>

        {status !== 'idle' && (
          <span className="text-xs text-blue-700 font-medium whitespace-nowrap">
            {status === 'playing' ? 'Membacakan (ID/EN)...' : 'Dijeda'}
          </span>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={onDismissNotice}
            className="text-amber-900 font-semibold hover:underline shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}
    </div>
  );
}
