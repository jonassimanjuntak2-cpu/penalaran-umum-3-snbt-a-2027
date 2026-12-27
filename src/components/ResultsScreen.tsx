import { Award, BookOpen, CheckCircle2, Clock, Home, RotateCcw, Target, XCircle } from 'lucide-react';
import { IRTResult } from '../types/exam';
import { formatTimeMMSS } from '../utils/irt';

interface ResultsScreenProps {
  participantName: string;
  mode: 'practice' | 'tryout';
  result: IRTResult;
  autoSubmitted: boolean;
  onReviewQuestions: () => void;
  onBackToCover: () => void;
  onRequestReset: () => void;
}

export function ResultsScreen({
  participantName,
  mode,
  result,
  autoSubmitted,
  onReviewQuestions,
  onBackToCover,
  onRequestReset,
}: ResultsScreenProps) {
  const scorePercent = Math.max(0, Math.min(100, ((result.score - 200) / 600) * 100));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div
        className="h-1.5 w-full shrink-0"
        style={{
          background: 'linear-gradient(90deg, #c8102e 0%, #2563eb 55%, #d97706 100%)',
        }}
        aria-hidden="true"
      />

      <main className="flex-1 px-4 sm:px-6 py-8 sm:py-10">
        <div className="max-w-5xl mx-auto space-y-6 animate-fade-in-up">
          {/* Score Hero Card */}
          <div
            className="wave-outline-frame"
            style={{
              ['--wave-c1' as string]: '#c8102e',
              ['--wave-c2' as string]: '#2563eb',
              ['--wave-c3' as string]: '#d97706',
              ['--wave-glow' as string]: 'rgba(37, 99, 235, 0.25)',
            }}
          >
            <div className="rounded-[17px] bg-white p-6 sm:p-8 lg:p-10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <div className="text-xs sm:text-sm font-medium text-slate-600">
                    <span className="text-red-700 font-semibold">
                      {mode === 'tryout' ? 'Hasil Try Out' : 'Ringkasan Latihan'}
                    </span>
                    <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                    <span>{participantName}</span>
                    {autoSubmitted && (
                      <>
                        <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                        <span className="text-amber-700 font-semibold">Dikumpulkan otomatis saat waktu habis</span>
                      </>
                    )}
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                    Estimasi Skor IRT Latihan
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    Kategori capaian: <strong className="text-slate-900">{result.bandLabel}</strong>.
                    Seluruh kunci dan pembahasan kini terbuka untuk Anda pelajari kembali.
                  </p>
                </div>

                <div className="shrink-0 text-left md:text-right">
                  <div className="font-mono-tabular text-5xl sm:text-6xl font-extrabold tracking-tight text-blue-700 leading-none">
                    {result.score}
                  </div>
                  <div className="mt-1.5 text-xs font-mono-tabular text-slate-500">
                    Rentang 200 – 800 · θ = {result.theta.toFixed(2)} (SE {result.standardError.toFixed(2)})
                  </div>
                </div>
              </div>

              {/* Scale meter */}
              <div className="mt-7">
                <div className="h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${scorePercent}%`,
                      background: 'linear-gradient(90deg, #c8102e 0%, #2563eb 60%, #d97706 100%)',
                    }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-xs font-mono-tabular text-slate-500">
                  <span>200</span>
                  <span>350</span>
                  <span>500</span>
                  <span>650</span>
                  <span>800</span>
                </div>
              </div>

              {/* Explicit IRT calibration disclaimer */}
              <p className="mt-4 text-xs leading-relaxed text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
                <strong>Catatan penting:</strong> Angka ini merupakan <em>Estimasi Skor IRT Latihan</em>{' '}
                berbasis model 2PL MAP (bukan skor resmi SNBT). Parameter kesulitan dan daya pembeda
                butir ditetapkan secara teoretis dan belum dikalibrasi menggunakan data populasi
                peserta nyata.
              </p>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            <div className="rounded-xl bg-white border border-slate-200 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>Benar</span>
              </div>
              <div className="font-mono-tabular text-2xl font-bold text-emerald-700">
                {result.correctCount}
              </div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                <XCircle className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                <span>Salah</span>
              </div>
              <div className="font-mono-tabular text-2xl font-bold text-red-700">
                {result.wrongCount}
              </div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-4">
              <div className="text-xs text-slate-500 mb-1">Kosong</div>
              <div className="font-mono-tabular text-2xl font-bold text-slate-700">
                {result.blankCount}
              </div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                <Target className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                <span>Akurasi</span>
              </div>
              <div className="font-mono-tabular text-2xl font-bold text-blue-700">
                {result.accuracyPercent}%
              </div>
            </div>
            <div className="col-span-2 lg:col-span-1 rounded-xl bg-white border border-slate-200 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                <Clock className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                <span>Waktu</span>
              </div>
              <div className="font-mono-tabular text-2xl font-bold text-slate-900">
                {formatTimeMMSS(result.elapsedSeconds)}
              </div>
            </div>
          </div>

          {/* Category analysis & Recommendations */}
          <div className="grid lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-950 mb-4">
                Analisis per Jenis Penalaran
              </h2>
              <div className="space-y-4">
                {result.categoryBreakdown.map((cat) => (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-semibold text-slate-800">{cat.category}</span>
                      <span className="font-mono-tabular text-xs text-slate-600">
                        {cat.correct}/{cat.total} benar · <strong>{cat.accuracy}%</strong>
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          cat.accuracy >= 75
                            ? 'bg-emerald-600'
                            : cat.accuracy >= 50
                            ? 'bg-amber-500'
                            : 'bg-red-600'
                        }`}
                        style={{ width: `${cat.accuracy}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <Award className="w-5 h-5 text-amber-600" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-slate-950">
                  Rekomendasi Belajar
                </h2>
              </div>
              <ul className="space-y-3 text-sm leading-relaxed text-slate-700">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                    {rec}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onReviewQuestions}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              Review Jawaban &amp; Pembahasan
            </button>
            <button
              type="button"
              onClick={onBackToCover}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm sm:text-base font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              Kembali ke Cover
            </button>
            <button
              type="button"
              onClick={onRequestReset}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm sm:text-base font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset Progres
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
