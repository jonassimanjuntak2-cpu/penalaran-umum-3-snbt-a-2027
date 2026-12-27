import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flag,
  Lightbulb,
  Lock,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ExamMode, OptionKey, Question, WavePalette } from '../types/exam';
import { StimulusVisual } from './StimulusVisual';
import { NarratorBar } from './NarratorBar';

interface QuestionSlideProps {
  question: Question;
  palette: WavePalette;
  mode: ExamMode;
  isFinished: boolean;
  selectedOption?: OptionKey;
  isFlagged: boolean;
  isPracticeChecked: boolean;
  explanationOpen: boolean;
  evalScratchpad: Record<string, 'B' | 'S'>;
  narratorStatus: 'idle' | 'playing' | 'paused';
  narratorRate: number;
  narratorNotice: string | null;
  onSelectOption: (key: OptionKey) => void;
  onCheckPractice: () => void;
  onToggleFlag: () => void;
  onToggleExplanation: () => void;
  onToggleEval: (rowId: string, value: 'B' | 'S') => void;
  onSpeakQuestion: () => void;
  onSpeakExplanation: () => void;
  onToggleNarratorPause: () => void;
  onStopNarrator: () => void;
  onNarratorRateChange: (rate: number) => void;
  onDismissNarratorNotice: () => void;
}

export function QuestionSlide({
  question,
  palette,
  mode,
  isFinished,
  selectedOption,
  isFlagged,
  isPracticeChecked,
  explanationOpen,
  evalScratchpad,
  narratorStatus,
  narratorRate,
  narratorNotice,
  onSelectOption,
  onCheckPractice,
  onToggleFlag,
  onToggleExplanation,
  onToggleEval,
  onSpeakQuestion,
  onSpeakExplanation,
  onToggleNarratorPause,
  onStopNarrator,
  onNarratorRateChange,
  onDismissNarratorNotice,
}: QuestionSlideProps) {
  const isLocked = mode === 'tryout' && !isFinished;
  const showEvaluation = (mode === 'practice' && isPracticeChecked) || isFinished;
  const isUserCorrect = Boolean(selectedOption && selectedOption === question.correctKey);
  const hasRichVisual =
    question.visualStimulus?.type === 'eval-table' ||
    question.visualStimulus?.type === 'bar-chart' ||
    question.visualStimulus?.type === 'scatter-plot' ||
    question.visualStimulus?.type === 'data-table' ||
    question.visualStimulus?.type === 'line-chart';

  const waveStyle = {
    ['--wave-c1' as string]: palette.c1,
    ['--wave-c2' as string]: palette.c2,
    ['--wave-c3' as string]: palette.c3,
    ['--wave-glow' as string]: palette.glow,
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-fade-in-up">
      {/* Animated Mechanical Wave Outline Box */}
      <div className="wave-outline-frame" style={waveStyle}>
        <div className="wave-outline-halo" aria-hidden="true" />
        <div className="rounded-[17px] bg-white p-5 sm:p-7 lg:p-8">
          {/* Top metadata & narrator row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600">
              <span className="font-display font-bold text-slate-950 text-base sm:text-lg">
                Soal {question.number}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="font-medium text-slate-800">{question.category}</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>{question.stimulusTypeLabel}</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>{question.difficultyLabel}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleFlag}
                aria-pressed={isFlagged}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isFlagged
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-amber-300 hover:text-amber-800'
                }`}
              >
                <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-500' : ''}`} aria-hidden="true" />
                {isFlagged ? 'Ditandai Ragu' : 'Ragu-ragu'}
              </button>
            </div>
          </div>

          {/* Flowing mechanical energy ribbon divider */}
          <div className="wave-energy-track my-4" aria-hidden="true">
            <div className="wave-energy-ribbon" />
          </div>

          {/* Compact Narrator Toolbar */}
          <div className="mb-5">
            <NarratorBar
              status={narratorStatus}
              rate={narratorRate}
              notice={narratorNotice}
              onPlay={onSpeakQuestion}
              onTogglePause={onToggleNarratorPause}
              onStop={onStopNarrator}
              onRateChange={onNarratorRateChange}
              onDismissNotice={onDismissNarratorNotice}
            />
          </div>

          {/* Responsive Layout: 2-column split for visual/table stimuli on desktop, single focused stack otherwise */}
          <div
            className={
              hasRichVisual
                ? 'grid lg:grid-cols-12 gap-6 lg:gap-8 items-start'
                : 'space-y-6'
            }
          >
            {/* Stimulus column */}
            <div className={hasRichVisual ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
              <div className="space-y-3">
                {question.stimulusParagraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="text-base sm:text-[1.06rem] leading-[1.72] text-slate-800 whitespace-pre-line"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {question.visualStimulus && (
                <div className="pt-1">
                  <StimulusVisual
                    stimulus={question.visualStimulus}
                    evalScratchpad={evalScratchpad}
                    onToggleEval={onToggleEval}
                  />
                </div>
              )}
            </div>

            {/* Prompt & Options column */}
            <div className={hasRichVisual ? 'lg:col-span-5 space-y-5' : 'space-y-5'}>
              <div className="pt-1 lg:pt-0">
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-950 leading-snug">
                  {question.prompt}
                </h2>
              </div>

              <div className="space-y-2.5" role="radiogroup" aria-label={`Pilihan jawaban soal ${question.number}`}>
                {question.options.map((opt) => {
                  const isSelected = selectedOption === opt.key;
                  const isCorrectOpt = showEvaluation && opt.key === question.correctKey;
                  const isWrongSelected = showEvaluation && isSelected && opt.key !== question.correctKey;

                  let cardStyle =
                    'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 text-slate-800';
                  let keyStyle = 'bg-slate-100 text-slate-700 border-slate-200';

                  if (isCorrectOpt) {
                    cardStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                    keyStyle = 'bg-emerald-600 text-white border-emerald-600';
                  } else if (isWrongSelected) {
                    cardStyle = 'bg-red-50 border-red-500 text-red-950';
                    keyStyle = 'bg-red-600 text-white border-red-600';
                  } else if (isSelected) {
                    cardStyle = 'bg-blue-50/80 border-blue-600 text-slate-950';
                    keyStyle = 'bg-blue-600 text-white border-blue-600';
                  }

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onSelectOption(opt.key)}
                      className={`w-full text-left flex items-start gap-3.5 px-4 py-3.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${cardStyle}`}
                    >
                      <span
                        className={`shrink-0 w-7 h-7 rounded-lg border font-mono-tabular text-sm font-bold flex items-center justify-center mt-0.5 transition-colors ${keyStyle}`}
                      >
                        {opt.key}
                      </span>
                      <span className="flex-1 text-sm sm:text-[15.5px] leading-relaxed">
                        {opt.text}
                      </span>
                      {isCorrectOpt && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-1" aria-label="Jawaban benar" />
                      )}
                      {isWrongSelected && (
                        <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-1" aria-label="Jawaban salah" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Action bar under question */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                {mode === 'practice' && !isPracticeChecked && (
                  <button
                    type="button"
                    disabled={!selectedOption}
                    onClick={onCheckPractice}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                      selectedOption
                        ? 'bg-red-700 text-white hover:bg-red-800 cursor-pointer'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    Periksa Jawaban
                  </button>
                )}

                {isLocked ? (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 text-sm font-medium cursor-not-allowed whitespace-nowrap"
                  >
                    <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Pembahasan Terkunci
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onToggleExplanation}
                    aria-expanded={explanationOpen}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                    {explanationOpen ? 'Tutup Pembahasan' : 'Buka Pembahasan'}
                    {explanationOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>

              {/* Status feedback in Practice mode or post-Try Out review */}
              {showEvaluation && (
                <div
                  role="status"
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium ${
                    isUserCorrect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : selectedOption
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {isUserCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>
                        <strong>Benar!</strong> Pilihan Anda ({selectedOption}) tepat sesuai kunci.
                      </span>
                    </>
                  ) : selectedOption ? (
                    <>
                      <XCircle className="w-5 h-5 text-red-600 shrink-0" aria-hidden="true" />
                      <span>
                        <strong>Kurang Tepat.</strong> Jawaban Anda {selectedOption}; kunci benar
                        adalah <strong>{question.correctKey}</strong>.
                      </span>
                    </>
                  ) : (
                    <span>
                      Soal ini belum dijawab. Kunci jawaban yang tepat adalah{' '}
                      <strong>{question.correctKey}</strong>.
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Expandable Explanation Drawer */}
          {!isLocked && explanationOpen && (
            <div className="mt-7 pt-6 border-t border-slate-200 space-y-5 animate-fade-in-up">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-display text-lg font-bold text-slate-950">
                    Pembahasan Lengkap
                  </h3>
                  <span className="font-mono-tabular text-sm font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                    Kunci: {question.correctKey}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onSpeakExplanation}
                  className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-4 cursor-pointer"
                >
                  Bacakan Pembahasan
                </button>
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-slate-800 font-medium">
                {question.explanation.summary}
              </p>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-3">
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    Langkah Analisis Runtut
                  </h4>
                  <ol className="space-y-2 list-decimal list-inside text-sm leading-relaxed text-slate-700">
                    {question.explanation.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                  <p className="pt-2 border-t border-slate-200 text-sm text-slate-800">
                    <strong className="text-emerald-800">Mengapa {question.correctKey} benar:</strong>{' '}
                    {question.explanation.whyCorrect}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl bg-amber-50/75 border border-amber-200 p-4">
                    <div className="flex items-center gap-1.5 text-amber-900 font-display text-sm font-bold mb-1">
                      <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Cara Cepat SNBT</span>
                    </div>
                    <p className="text-sm leading-relaxed text-amber-950">
                      {question.explanation.fastTrick}
                    </p>
                  </div>

                  <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      Mengapa Distraktor Salah
                    </h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                      {question.explanation.distractorNotes.map((dn) => (
                        <li key={dn.option} className="leading-relaxed">
                          <strong className="font-mono-tabular text-red-700 mr-1.5">
                            ({dn.option})
                          </strong>
                          {dn.reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-sm text-blue-950">
                <p>
                  <strong>Kesimpulan &amp; Pola:</strong> {question.explanation.conclusion}
                </p>
                <button
                  type="button"
                  onClick={onToggleExplanation}
                  className="text-xs font-bold text-blue-800 hover:underline whitespace-nowrap cursor-pointer"
                >
                  Tutup Pembahasan
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
