import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Clock,
  Grid,
  Home,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_DURATION_MINUTES, QUESTIONS, TOTAL_QUESTIONS } from './data/questions';
import { getSlideMotivation, getWavePalette } from './data/motivations';
import { ExamMode, OptionKey, Question, SavedProgress } from './types/exam';
import { calculateIRTResult, formatTimeMMSS } from './utils/irt';
import { clearProgress, loadProgress, saveProgress } from './utils/storage';
import { BilingualNarrator } from './utils/tts';
import { CoverScreen } from './components/CoverScreen';
import { QuestionSlide } from './components/QuestionSlide';
import { NavigatorModal } from './components/NavigatorModal';
import { ResultsScreen } from './components/ResultsScreen';
import { ConfirmDialog } from './components/ConfirmDialog';

type AppView = 'cover' | 'exam' | 'results';

function buildQuestionSpeechText(q: Question): string {
  const parts: string[] = [
    `Soal nomor ${q.number}. ${q.category}.`,
    ...q.stimulusParagraphs,
  ];

  if (q.visualStimulus) {
    switch (q.visualStimulus.type) {
      case 'eval-table':
        parts.push(q.visualStimulus.title);
        q.visualStimulus.rows.forEach((row, idx) => {
          parts.push(`Pernyataan ${idx + 1}: ${row.statement}`);
        });
        break;
      case 'statement-list':
        parts.push(q.visualStimulus.title);
        q.visualStimulus.items.forEach((it) => {
          parts.push(`${it.num}. ${it.text}`);
        });
        break;
      case 'cipher':
        parts.push(q.visualStimulus.title);
        q.visualStimulus.examples.forEach((ex) => {
          parts.push(`${ex.indonesian} diterjemahkan sebagai ${ex.code}.`);
        });
        break;
      case 'bar-chart':
        parts.push(`${q.visualStimulus.title}. Perhatikan grafik batang pada layar.`);
        q.visualStimulus.data.forEach((d) => {
          parts.push(
            `${d.label}: modal ${d.values.modal} dan pendapatan ${d.values.pendapatan} ${q.visualStimulus?.type === 'bar-chart' ? q.visualStimulus.unit : ''}.`
          );
        });
        break;
      case 'scatter-plot':
        parts.push(`${q.visualStimulus.title}. Perhatikan titik armada pada grafik sebar.`);
        q.visualStimulus.points.forEach((pt) => {
          parts.push(`Armada ${pt.label}: waktu ${pt.x} jam, jarak ${pt.y} kilometer.`);
        });
        break;
      case 'data-table':
        parts.push(`${q.visualStimulus.title}.`);
        q.visualStimulus.rows.forEach((r) => {
          parts.push(`${r.label}: ${r.cells.join(', ')}.`);
        });
        break;
      case 'line-chart':
        parts.push(`${q.visualStimulus.title}. Perhatikan grafik garis penjualan Senin sampai Jumat.`);
        break;
      case 'math-expression':
        parts.push(`Ekspresi acuan: ${q.visualStimulus.expression}.`);
        break;
      case 'sequence':
        parts.push(`Barisan bilangan: ${q.visualStimulus.terms.filter((t) => t !== '?').join(', ')}.`);
        break;
    }
  }

  parts.push(q.prompt);
  q.options.forEach((opt) => {
    parts.push(`Pilihan ${opt.key}: ${opt.text}`);
  });
  return parts.join(' ');
}

function buildExplanationSpeechText(q: Question): string {
  const parts = [
    `Pembahasan soal nomor ${q.number}. Kunci jawaban adalah ${q.correctKey}.`,
    q.explanation.summary,
    ...q.explanation.steps,
    `Cara cepat: ${q.explanation.fastTrick}`,
    `Alasan pilihan benar: ${q.explanation.whyCorrect}`,
    `Kesimpulan: ${q.explanation.conclusion}`,
  ];
  return parts.join(' ');
}

export default function App() {
  const initialSaved = useMemo(() => loadProgress(), []);

  const [view, setView] = useState<AppView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'exam';
      }
    }
    return 'cover';
  });

  const [savedSnapshot, setSavedSnapshot] = useState<SavedProgress | null>(initialSaved);
  const [participantName, setParticipantName] = useState<string>(
    initialSaved?.participantName || 'Peserta SNBT'
  );
  const [mode, setMode] = useState<ExamMode>(initialSaved?.mode || 'practice');
  const [currentIndex, setCurrentIndex] = useState<number>(
    Math.min(TOTAL_QUESTIONS - 1, initialSaved?.currentIndex ?? 0)
  );
  const [answers, setAnswers] = useState<Record<number, OptionKey>>(initialSaved?.answers ?? {});
  const [checkedPractice, setCheckedPractice] = useState<Record<number, boolean>>(
    initialSaved?.checkedPractice ?? {}
  );
  const [flagged, setFlagged] = useState<Record<number, boolean>>(initialSaved?.flagged ?? {});
  const [evalScratchpad, setEvalScratchpad] = useState<Record<string, 'B' | 'S'>>(
    initialSaved?.evalScratchpad ?? {}
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(
    initialSaved?.durationMinutes ?? DEFAULT_DURATION_MINUTES
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    initialSaved?.remainingSeconds ?? DEFAULT_DURATION_MINUTES * 60
  );
  const [deadlineTimestamp, setDeadlineTimestamp] = useState<number | null>(
    initialSaved?.deadlineTimestamp ?? null
  );
  const [startedAt, setStartedAt] = useState<number>(initialSaved?.startedAt ?? Date.now());
  const [submittedAt, setSubmittedAt] = useState<number | null>(initialSaved?.submittedAt ?? null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(initialSaved?.elapsedSeconds ?? 0);
  const [isFinished, setIsFinished] = useState<boolean>(initialSaved?.isFinished ?? false);
  const [autoSubmitted, setAutoSubmitted] = useState<boolean>(false);
  const [reduceMotion, setReduceMotion] = useState<boolean>(initialSaved?.reduceMotion ?? false);

  const [openExplanations, setOpenExplanations] = useState<Record<number, boolean>>({});
  const [navOpen, setNavOpen] = useState<boolean>(false);
  const [confirmFinishOpen, setConfirmFinishOpen] = useState<boolean>(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [fullscreenNotice, setFullscreenNotice] = useState<string | null>(null);

  // Narrator state
  const [narratorStatus, setNarratorStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [narratorRate, setNarratorRate] = useState<number>(1.0);
  const [narratorNotice, setNarratorNotice] = useState<string | null>(null);
  const narratorRef = useRef<BilingualNarrator | null>(null);

  useEffect(() => {
    narratorRef.current = new BilingualNarrator({
      onStateChange: setNarratorStatus,
      onNotice: setNarratorNotice,
    });
    return () => {
      narratorRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    narratorRef.current?.setRate(narratorRate);
  }, [narratorRate]);

  // Apply reduced motion class to body
  useEffect(() => {
    document.body.classList.toggle('reduce-motion', reduceMotion);
  }, [reduceMotion]);

  // Track Fullscreen API state
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Stop speech whenever changing slide or view
  useEffect(() => {
    narratorRef.current?.stop();
  }, [currentIndex, view]);

  // Persist progress automatically whenever state evolves (only after entering exam/results or when snapshot exists)
  const persistNow = useCallback(
    (overrides?: Partial<SavedProgress>) => {
      const payload: SavedProgress = {
        version: 1,
        participantName,
        mode,
        currentIndex,
        answers,
        checkedPractice,
        flagged,
        evalScratchpad,
        durationMinutes,
        remainingSeconds,
        deadlineTimestamp,
        startedAt,
        submittedAt,
        elapsedSeconds,
        isFinished,
        reduceMotion,
        ...overrides,
      };
      saveProgress(payload);
      setSavedSnapshot(payload);
    },
    [
      participantName,
      mode,
      currentIndex,
      answers,
      checkedPractice,
      flagged,
      evalScratchpad,
      durationMinutes,
      remainingSeconds,
      deadlineTimestamp,
      startedAt,
      submittedAt,
      elapsedSeconds,
      isFinished,
      reduceMotion,
    ]
  );

  useEffect(() => {
    if (view === 'exam' || view === 'results') {
      persistNow();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    view,
    participantName,
    mode,
    currentIndex,
    answers,
    checkedPractice,
    flagged,
    evalScratchpad,
    durationMinutes,
    isFinished,
    reduceMotion,
    submittedAt,
  ]);

  const finishExam = useCallback(
    (isAuto = false) => {
      narratorRef.current?.stop();
      const now = Date.now();
      const totalElapsed = Math.max(
        1,
        mode === 'tryout' && deadlineTimestamp
          ? Math.min(durationMinutes * 60, Math.round((now - startedAt) / 1000))
          : Math.round((now - startedAt) / 1000)
      );
      setIsFinished(true);
      setAutoSubmitted(isAuto);
      setSubmittedAt(now);
      setElapsedSeconds(totalElapsed);
      setDeadlineTimestamp(null);
      setConfirmFinishOpen(false);
      setView('results');
      persistNow({
        isFinished: true,
        submittedAt: now,
        elapsedSeconds: totalElapsed,
        deadlineTimestamp: null,
      });
    },
    [mode, deadlineTimestamp, durationMinutes, startedAt, persistNow]
  );

  // Live countdown timer for Try Out
  useEffect(() => {
    if (view !== 'exam' || mode !== 'tryout' || isFinished || !deadlineTimestamp) {
      return;
    }

    const tick = () => {
      const left = Math.max(0, Math.ceil((deadlineTimestamp - Date.now()) / 1000));
      setRemainingSeconds(left);
      if (left <= 0) {
        finishExam(true);
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [view, mode, isFinished, deadlineTimestamp, finishExam]);

  // Keyboard navigation ArrowLeft / ArrowRight when inside exam view
  useEffect(() => {
    if (view !== 'exam' || navOpen || confirmFinishOpen || confirmResetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' && currentIndex < TOTAL_QUESTIONS - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, currentIndex, navOpen, confirmFinishOpen, confirmResetOpen]);

  const handleStart = (selectedMode: ExamMode, name: string, durationMins: number) => {
    narratorRef.current?.stop();
    const now = Date.now();
    const durationSec = durationMins * 60;
    const nextDeadline = selectedMode === 'tryout' ? now + durationSec * 1000 : null;

    setParticipantName(name);
    setMode(selectedMode);
    setCurrentIndex(0);
    setAnswers({});
    setCheckedPractice({});
    setFlagged({});
    setEvalScratchpad({});
    setOpenExplanations({});
    setDurationMinutes(durationMins);
    setRemainingSeconds(durationSec);
    setDeadlineTimestamp(nextDeadline);
    setStartedAt(now);
    setSubmittedAt(null);
    setElapsedSeconds(0);
    setIsFinished(false);
    setAutoSubmitted(false);
    setView('exam');

    saveProgress({
      version: 1,
      participantName: name,
      mode: selectedMode,
      currentIndex: 0,
      answers: {},
      checkedPractice: {},
      flagged: {},
      evalScratchpad: {},
      durationMinutes: durationMins,
      remainingSeconds: durationSec,
      deadlineTimestamp: nextDeadline,
      startedAt: now,
      submittedAt: null,
      elapsedSeconds: 0,
      isFinished: false,
      reduceMotion,
    });
  };

  const handleContinue = () => {
    if (!savedSnapshot) return;
    if (savedSnapshot.isFinished) {
      setView('results');
    } else {
      // Check if Try Out deadline already expired while browser was closed
      if (
        savedSnapshot.mode === 'tryout' &&
        savedSnapshot.deadlineTimestamp &&
        savedSnapshot.deadlineTimestamp <= Date.now()
      ) {
        finishExam(true);
      } else {
        setView('exam');
      }
    }
  };

  const handleResetConfirmed = () => {
    narratorRef.current?.stop();
    clearProgress();
    setSavedSnapshot(null);
    setParticipantName('');
    setAnswers({});
    setCheckedPractice({});
    setFlagged({});
    setEvalScratchpad({});
    setOpenExplanations({});
    setCurrentIndex(0);
    setDurationMinutes(DEFAULT_DURATION_MINUTES);
    setRemainingSeconds(DEFAULT_DURATION_MINUTES * 60);
    setDeadlineTimestamp(null);
    setSubmittedAt(null);
    setElapsedSeconds(0);
    setIsFinished(false);
    setAutoSubmitted(false);
    setConfirmResetOpen(false);
    setView('cover');
  };

  const handleToggleFullscreen = async () => {
    setFullscreenNotice(null);
    try {
      if (!document.fullscreenEnabled) {
        setFullscreenNotice('Browser ini tidak mendukung mode layar penuh.');
        return;
      }
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setFullscreenNotice('Mode layar penuh diblokir oleh pengaturan browser/iframe.');
    }
  };

  const activeQuestion = QUESTIONS[currentIndex];
  const activePalette = getWavePalette(currentIndex);
  const activeMotivation = getSlideMotivation(currentIndex);
  const answeredTotal = Object.keys(answers).length;
  const flaggedTotal = Object.keys(flagged).filter((k) => flagged[Number(k)]).length;

  const irtResult = useMemo(() => {
    const secs = isFinished
      ? elapsedSeconds
      : Math.max(0, Math.round((Date.now() - startedAt) / 1000));
    return calculateIRTResult(QUESTIONS, answers, secs);
  }, [answers, isFinished, elapsedSeconds, startedAt]);

  if (view === 'cover') {
    return (
      <>
        <CoverScreen
          initialName={savedSnapshot?.participantName || ''}
          initialDuration={durationMinutes}
          savedProgress={savedSnapshot}
          onStart={handleStart}
          onContinue={handleContinue}
          onRequestReset={() => setConfirmResetOpen(true)}
        />
        <ConfirmDialog
          open={confirmResetOpen}
          title="Reset Seluruh Progres?"
          description="Nama peserta, seluruh jawaban, status ragu-ragu, dan timer tersimpan akan dihapus. Bank soal, stimulus, kunci, dan pembahasan tetap aman."
          confirmLabel="Ya, Reset Progres"
          tone="danger"
          onConfirm={handleResetConfirmed}
          onCancel={() => setConfirmResetOpen(false)}
        />
      </>
    );
  }

  if (view === 'results') {
    return (
      <>
        <ResultsScreen
          participantName={participantName || 'Peserta SNBT'}
          mode={mode}
          result={irtResult}
          autoSubmitted={autoSubmitted}
          onReviewQuestions={() => {
            setCurrentIndex(0);
            setView('exam');
          }}
          onBackToCover={() => setView('cover')}
          onRequestReset={() => setConfirmResetOpen(true)}
        />
        <ConfirmDialog
          open={confirmResetOpen}
          title="Reset Seluruh Progres?"
          description="Seluruh hasil, jawaban, dan progres tersimpan akan dihapus agar Anda bisa memulai ulang dari awal."
          confirmLabel="Ya, Reset Progres"
          tone="danger"
          onConfirm={handleResetConfirmed}
          onCancel={() => setConfirmResetOpen(false)}
        />
      </>
    );
  }

  const isLowTime = mode === 'tryout' && !isFinished && remainingSeconds <= 300;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Compact Sticky Motivational Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 h-14 flex items-center justify-between gap-3">
          {/* Left: Home + concise brand/mode */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setView('cover')}
              aria-label="Kembali ke halaman cover"
              className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
            >
              <Home className="w-4 h-4" />
            </button>
            <div className="min-w-0 hidden sm:block">
              <div className="font-display text-sm font-bold text-slate-900 truncate whitespace-nowrap">
                {activeMotivation.header}
              </div>
              <div className="text-[11px] text-slate-500 truncate whitespace-nowrap">
                {participantName} · {mode === 'tryout' ? (isFinished ? 'Review Try Out' : 'Try Out') : 'Latihan'} · Soal {currentIndex + 1}/{TOTAL_QUESTIONS}
              </div>
            </div>
            <div className="sm:hidden font-mono-tabular text-xs font-bold text-slate-800 whitespace-nowrap">
              {currentIndex + 1}/{TOTAL_QUESTIONS}
            </div>
          </div>

          {/* Right: Compact Timer (Try Out), Navigator, Motion toggle, Fullscreen, Reset */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {mode === 'tryout' && !isFinished && (
              <div
                aria-label="Sisa waktu try out"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-mono-tabular text-xs sm:text-sm font-bold whitespace-nowrap ${
                  isLowTime
                    ? 'bg-red-50 border-red-300 text-red-700'
                    : 'bg-blue-50 border-blue-200 text-blue-800'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {formatTimeMMSS(remainingSeconds)}
              </div>
            )}

            <button
              type="button"
              onClick={() => setNavOpen(true)}
              aria-label="Buka panel nomor soal"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Grid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Daftar Soal</span>
              <span className="font-mono-tabular text-slate-500">
                ({answeredTotal}/{TOTAL_QUESTIONS})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setReduceMotion((v) => !v)}
              aria-pressed={reduceMotion}
              aria-label={reduceMotion ? 'Aktifkan animasi tepi' : 'Kurangi animasi tepi'}
              title={reduceMotion ? 'Aktifkan animasi tepi' : 'Kurangi animasi tepi'}
              className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors cursor-pointer ${
                reduceMotion
                  ? 'bg-slate-100 border-slate-300 text-slate-500'
                  : 'bg-white border-slate-200 text-amber-600 hover:bg-amber-50'
              }`}
            >
              <Sparkles className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Keluar Fullscreen' : 'Fullscreen'}
              title={isFullscreen ? 'Keluar Fullscreen' : 'Fullscreen'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {isFinished ? (
              <button
                type="button"
                onClick={() => setView('results')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                <BarChart3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Skor</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmFinishOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-700 text-white text-xs sm:text-sm font-semibold hover:bg-red-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Selesai
              </button>
            )}
          </div>
        </div>

        {/* Thin progress line */}
        <div className="h-0.5 bg-slate-100 w-full">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${((currentIndex + 1) / TOTAL_QUESTIONS) * 100}%`,
              background: `linear-gradient(90deg, ${activePalette.c1}, ${activePalette.c2})`,
            }}
          />
        </div>
      </header>

      {/* Mobile-only compact motivation line */}
      <div className="sm:hidden px-4 py-1.5 bg-white border-b border-slate-100 text-xs font-medium text-slate-700 text-center">
        {activeMotivation.header}
      </div>

      {fullscreenNotice && (
        <div className="max-w-6xl mx-auto w-full px-4 pt-3">
          <div
            role="status"
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800"
          >
            <span>{fullscreenNotice}</span>
            <button
              type="button"
              onClick={() => setFullscreenNotice(null)}
              className="font-semibold hover:underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Main Slide Area */}
      <main className="flex-1 px-3 sm:px-5 lg:px-8 py-5 sm:py-7">
        <QuestionSlide
          question={activeQuestion}
          palette={activePalette}
          mode={mode}
          isFinished={isFinished}
          selectedOption={answers[activeQuestion.id]}
          isFlagged={Boolean(flagged[activeQuestion.id])}
          isPracticeChecked={Boolean(checkedPractice[activeQuestion.id])}
          explanationOpen={Boolean(openExplanations[activeQuestion.id])}
          evalScratchpad={evalScratchpad}
          narratorStatus={narratorStatus}
          narratorRate={narratorRate}
          narratorNotice={narratorNotice}
          onSelectOption={(key) => {
            if (isFinished && mode === 'tryout') return;
            setAnswers((prev) => ({ ...prev, [activeQuestion.id]: key }));
            // If user changes answer in practice after checking, allow re-checking
            if (mode === 'practice' && checkedPractice[activeQuestion.id]) {
              setCheckedPractice((prev) => {
                const next = { ...prev };
                delete next[activeQuestion.id];
                return next;
              });
            }
          }}
          onCheckPractice={() => {
            setCheckedPractice((prev) => ({ ...prev, [activeQuestion.id]: true }));
          }}
          onToggleFlag={() => {
            setFlagged((prev) => ({ ...prev, [activeQuestion.id]: !prev[activeQuestion.id] }));
          }}
          onToggleExplanation={() => {
            if (mode === 'tryout' && !isFinished) return;
            setOpenExplanations((prev) => ({
              ...prev,
              [activeQuestion.id]: !prev[activeQuestion.id],
            }));
          }}
          onToggleEval={(rowId, value) => {
            setEvalScratchpad((prev) => {
              const next = { ...prev };
              if (next[rowId] === value) {
                delete next[rowId];
              } else {
                next[rowId] = value;
              }
              return next;
            });
          }}
          onSpeakQuestion={() => {
            narratorRef.current?.speak(buildQuestionSpeechText(activeQuestion));
          }}
          onSpeakExplanation={() => {
            if (mode === 'tryout' && !isFinished) return;
            narratorRef.current?.speak(buildExplanationSpeechText(activeQuestion));
          }}
          onToggleNarratorPause={() => narratorRef.current?.togglePause()}
          onStopNarrator={() => narratorRef.current?.stop()}
          onNarratorRateChange={setNarratorRate}
          onDismissNarratorNotice={() => setNarratorNotice(null)}
        />

        {/* Slide Navigation Controls */}
        <div className="max-w-6xl mx-auto mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors whitespace-nowrap ${
              currentIndex === 0
                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50 cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Sebelumnya
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Progres
          </button>

          {currentIndex < TOTAL_QUESTIONS - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(TOTAL_QUESTIONS - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Berikutnya
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : isFinished ? (
            <button
              type="button"
              onClick={() => setView('results')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Lihat Skor IRT
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmFinishOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-700 text-white text-sm font-semibold hover:bg-red-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Selesai &amp; Nilai
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </main>

      {/* Compact Motivational Footer */}
      <footer className="bg-white border-t border-slate-200 px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-xs text-slate-600">
          <p className="font-medium text-slate-700 text-center sm:text-left">
            {activeMotivation.footer}
          </p>
          <p className="text-[11px] text-slate-400 whitespace-nowrap font-mono-tabular">
            {answeredTotal} dijawab · {flaggedTotal} ragu-ragu
          </p>
        </div>
      </footer>

      {/* Modals */}
      <NavigatorModal
        open={navOpen}
        questions={QUESTIONS}
        currentIndex={currentIndex}
        answers={answers}
        flagged={flagged}
        checkedPractice={checkedPractice}
        mode={mode}
        isFinished={isFinished}
        onSelect={setCurrentIndex}
        onClose={() => setNavOpen(false)}
      />

      <ConfirmDialog
        open={confirmFinishOpen}
        title={mode === 'tryout' ? 'Kumpulkan Jawaban Try Out?' : 'Akhiri Sesi Latihan & Lihat Skor?'}
        description={`Anda telah menjawab ${answeredTotal} dari ${TOTAL_QUESTIONS} soal${
          flaggedTotal > 0 ? ` (${flaggedTotal} masih ditandai ragu-ragu)` : ''
        }. Setelah dikirim, estimasi skor IRT latihan (200–800) akan dihitung dan seluruh pembahasan dibuka.`}
        confirmLabel="Kumpulkan & Lihat Skor"
        tone="primary"
        onConfirm={() => finishExam(false)}
        onCancel={() => setConfirmFinishOpen(false)}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset Seluruh Progres?"
        description="Nama peserta, seluruh jawaban, tanda ragu-ragu, dan sisa waktu akan dihapus. Bank soal, stimulus, kunci, dan pembahasan tidak akan terhapus."
        confirmLabel="Ya, Reset Progres"
        tone="danger"
        onConfirm={handleResetConfirmed}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
