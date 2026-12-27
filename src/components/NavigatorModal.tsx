import { CheckCircle2, Flag, X, XCircle } from 'lucide-react';
import { ExamMode, OptionKey, Question } from '../types/exam';

interface NavigatorModalProps {
  open: boolean;
  questions: Question[];
  currentIndex: number;
  answers: Record<number, OptionKey>;
  flagged: Record<number, boolean>;
  checkedPractice: Record<number, boolean>;
  mode: ExamMode;
  isFinished: boolean;
  onSelect: (index: number) => void;
  onClose: () => void;
}

export function NavigatorModal({
  open,
  questions,
  currentIndex,
  answers,
  flagged,
  checkedPractice,
  mode,
  isFinished,
  onSelect,
  onClose,
}: NavigatorModalProps) {
  if (!open) return null;

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const flaggedCount = questions.filter((q) => Boolean(flagged[q.id])).length;
  const blankCount = questions.length - answeredCount;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nav-panel-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xl animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 id="nav-panel-title" className="font-display text-lg font-bold text-slate-900">
              Navigasi Nomor Soal
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5 font-mono-tabular">
              Dijawab: <strong>{answeredCount}</strong> · Kosong: <strong>{blankCount}</strong> ·
              Ragu-ragu: <strong>{flaggedCount}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel nomor soal"
            className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5 my-5 max-h-[60vh] overflow-y-auto pr-1">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const userAns = answers[q.id];
            const isFlagged = Boolean(flagged[q.id]);
            const canShowCorrectness =
              (mode === 'practice' && Boolean(checkedPractice[q.id])) || isFinished;
            const isCorrect = canShowCorrectness && userAns === q.correctKey;
            const isWrong = canShowCorrectness && Boolean(userAns) && userAns !== q.correctKey;

            let toneClasses = 'bg-white border-slate-200 text-slate-700 hover:border-slate-400';
            if (isCorrect) {
              toneClasses = 'bg-emerald-50 border-emerald-400 text-emerald-800';
            } else if (isWrong) {
              toneClasses = 'bg-red-50 border-red-400 text-red-800';
            } else if (isFlagged) {
              toneClasses = 'bg-amber-50 border-amber-400 text-amber-900';
            } else if (userAns) {
              toneClasses = 'bg-blue-600 border-blue-600 text-white';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  onSelect(idx);
                  onClose();
                }}
                aria-label={`Buka soal nomor ${q.number}${userAns ? `, jawaban ${userAns}` : ', belum dijawab'}${isFlagged ? ', ditandai ragu-ragu' : ''}`}
                className={`relative h-12 rounded-xl border font-mono-tabular text-sm font-semibold flex flex-col items-center justify-center transition-colors cursor-pointer ${toneClasses} ${
                  isCurrent ? 'ring-2 ring-offset-1 ring-slate-900' : ''
                }`}
              >
                <span className="leading-none">{q.number}</span>
                {isCorrect ? (
                  <CheckCircle2 className="w-3 h-3 mt-0.5 text-emerald-700" aria-hidden="true" />
                ) : isWrong ? (
                  <XCircle className="w-3 h-3 mt-0.5 text-red-700" aria-hidden="true" />
                ) : isFlagged ? (
                  <Flag className="w-3 h-3 mt-0.5 text-amber-700 fill-amber-500" aria-hidden="true" />
                ) : userAns ? (
                  <span className="text-[10px] leading-none mt-0.5 opacity-90">{userAns}</span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-blue-600 inline-block" /> Sudah dijawab
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-white border border-slate-300 inline-block" /> Belum dijawab
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-100 border border-amber-400 inline-block" /> Ragu-ragu
          </span>
          {(mode === 'practice' || isFinished) && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-400 inline-block" /> Benar
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-red-100 border border-red-400 inline-block" /> Salah
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
