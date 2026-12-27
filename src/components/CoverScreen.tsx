import { useState } from 'react';
import { ArrowRight, BookOpen, Clock, Play, RotateCcw, Trophy } from 'lucide-react';
import { ExamMode, SavedProgress } from '../types/exam';
import { TOTAL_QUESTIONS } from '../data/questions';

interface CoverScreenProps {
  initialName: string;
  initialDuration: number;
  savedProgress: SavedProgress | null;
  onStart: (mode: ExamMode, name: string, durationMinutes: number) => void;
  onContinue: () => void;
  onRequestReset: () => void;
}

const DURATION_OPTIONS = [20, 25, 30, 40, 45];
const HERO_IMAGE_SRC = '/src/assets/images/snbt_cover_hero_1798396410778.jpg';

export function CoverScreen({
  initialName,
  initialDuration,
  savedProgress,
  onStart,
  onContinue,
  onRequestReset,
}: CoverScreenProps) {
  const [name, setName] = useState(initialName);
  const [duration, setDuration] = useState(initialDuration);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const answeredCount = savedProgress ? Object.keys(savedProgress.answers).length : 0;

  const handleLaunch = (mode: ExamMode) => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Mohon isi nama lengkap peserta minimal 2 karakter sebelum memulai.');
      return;
    }
    setError(null);
    onStart(mode, trimmed, duration);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Accent bar Merah-Biru-Emas tipis di bagian paling atas */}
      <div
        className="h-1.5 w-full shrink-0"
        style={{
          background: 'linear-gradient(90deg, #c8102e 0%, #c8102e 42%, #2563eb 78%, #d97706 100%)',
        }}
        aria-hidden="true"
      />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        <div className="w-full max-w-6xl">
          <div className="wave-outline-frame shadow-xl" style={{ ['--wave-c1' as string]: '#c8102e', ['--wave-c2' as string]: '#2563eb', ['--wave-c3' as string]: '#d97706', ['--wave-glow' as string]: 'rgba(200, 16, 46, 0.22)' }}>
            <div className="relative rounded-[18px] bg-white overflow-hidden grid lg:grid-cols-12 items-stretch">
              {/* Background hero image on right half for desktop, subtle top banner for mobile */}
              <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between relative z-10">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 mb-5">
                    <span className="text-red-700 font-semibold">SNBT 2027</span>
                    <span aria-hidden="true">·</span>
                    <span>{TOTAL_QUESTIONS} Soal HOTS</span>
                    <span aria-hidden="true">·</span>
                    <span>Standar Penalaran Umum</span>
                  </div>

                  <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-tight text-slate-950 leading-[1.12] [text-wrap:balance]">
                    Penalaran Umum Gacor{' '}
                    <span className="text-red-700">Mister Jonas 3</span>
                  </h1>

                  <p className="mt-3 text-base sm:text-lg font-medium text-blue-700">
                    Latihan &amp; Try Out SNBT 2027
                  </p>

                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600 max-w-xl">
                    Asah logika deduktif, evaluasi argumen, interpretasi grafik dan tabel, serta
                    penalaran kuantitatif HOTS dengan pembahasan mendalam, narator dwibahasa
                    Indonesia/Inggris, dan estimasi skor IRT latihan (200–800).
                  </p>
                </div>

                {/* Form peserta & tombol mulai */}
                <div className="mt-8 space-y-5 max-w-xl">
                  <div className="grid sm:grid-cols-12 gap-3.5">
                    <div className="sm:col-span-8">
                      <label
                        htmlFor="participant-name"
                        className="block text-sm font-semibold text-slate-800 mb-1.5"
                      >
                        Nama Lengkap Peserta
                      </label>
                      <input
                        id="participant-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="Contoh: Nadia Putri Maharani"
                        autoComplete="name"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label
                        htmlFor="tryout-duration"
                        className="block text-sm font-semibold text-slate-800 mb-1.5"
                      >
                        Durasi Try Out
                      </label>
                      <select
                        id="tryout-duration"
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm sm:text-base font-mono-tabular text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 cursor-pointer"
                      >
                        {DURATION_OPTIONS.map((m) => (
                          <option key={m} value={m}>
                            {m} menit
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="text-sm font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => handleLaunch('practice')}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-red-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Mulai Latihan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLaunch('tryout')}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Mulai Try Out
                    </button>
                  </div>

                  {savedProgress && (
                    <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-sm text-slate-600">
                        Progres tersimpan:{' '}
                        <strong className="text-slate-900">{savedProgress.participantName || 'Peserta'}</strong>
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {answeredCount}/{TOTAL_QUESTIONS} dijawab
                        </span>
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                        <span>{savedProgress.mode === 'tryout' ? 'Try Out' : 'Latihan'}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={onContinue}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          {savedProgress.isFinished ? 'Lihat Hasil' : 'Lanjutkan Progres'}
                        </button>
                        <button
                          type="button"
                          onClick={onRequestReset}
                          aria-label="Reset Progres"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          Reset
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right visual stage */}
              <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200/80 overflow-hidden">
                {!imgFailed ? (
                  <img
                    src={HERO_IMAGE_SRC}
                    alt="Ilustrasi geometris arsitektural merah, biru elektrik, dan emas melambangkan ketajaman logika SNBT 2027"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-right"
                  />
                ) : (
                  <div
                    className="w-full h-full"
                    style={{
                      background:
                        'linear-gradient(135deg, #f8fafc 0%, #fee2e2 35%, #dbeafe 72%, #fef3c7 100%)',
                    }}
                  />
                )}
                {/* Soft readability scrim for bottom highlights */}
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 pt-14 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-transparent text-white">
                  <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold mb-1.5">
                    <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Simulasi Siap Ujian</span>
                  </div>
                  <p className="text-sm leading-snug text-white">
                    30 soal utuh berurutan · Tabel evaluasi B/S · Grafik batang, scatter plot, dan
                    garis interaktif · Estimasi skor IRT 2PL
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 3-column concise info strip */}
          <div className="mt-6 grid sm:grid-cols-3 gap-4 text-sm text-slate-600 px-1">
            <div className="flex items-start gap-2.5">
              <ArrowRight className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-slate-900">Mode Latihan:</strong> periksa jawaban seketika,
                buka pembahasan lengkap, dan ulangi kapan saja.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <ArrowRight className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-slate-900">Mode Try Out:</strong> timer aktif, penanda
                ragu-ragu, kunci tersembunyi, dan auto-submit saat waktu habis.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <ArrowRight className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-slate-900">Narator &amp; Progres:</strong> bacakan dwibahasa
                ID/EN tanpa API key dan tersimpan otomatis di perangkat Anda.
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
