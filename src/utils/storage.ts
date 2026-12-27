import { SavedProgress } from '../types/exam';

const STORAGE_KEY = 'pu_gacor_mj3_progress_v1';

export function isStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    const probeKey = '__pu_mj3_probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

export function loadProgress(): SavedProgress | null {
  if (!isStorageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return null;
    }
    if (parsed.mode !== 'practice' && parsed.mode !== 'tryout') {
      return null;
    }
    return {
      version: 1,
      participantName: typeof parsed.participantName === 'string' ? parsed.participantName : '',
      mode: parsed.mode,
      currentIndex:
        typeof parsed.currentIndex === 'number' && Number.isFinite(parsed.currentIndex)
          ? Math.max(0, Math.floor(parsed.currentIndex))
          : 0,
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      checkedPractice:
        parsed.checkedPractice && typeof parsed.checkedPractice === 'object'
          ? parsed.checkedPractice
          : {},
      flagged: parsed.flagged && typeof parsed.flagged === 'object' ? parsed.flagged : {},
      evalScratchpad:
        parsed.evalScratchpad && typeof parsed.evalScratchpad === 'object'
          ? parsed.evalScratchpad
          : {},
      durationMinutes:
        typeof parsed.durationMinutes === 'number' && parsed.durationMinutes > 0
          ? parsed.durationMinutes
          : 30,
      remainingSeconds:
        typeof parsed.remainingSeconds === 'number' && Number.isFinite(parsed.remainingSeconds)
          ? Math.max(0, Math.floor(parsed.remainingSeconds))
          : 30 * 60,
      deadlineTimestamp:
        typeof parsed.deadlineTimestamp === 'number' && Number.isFinite(parsed.deadlineTimestamp)
          ? parsed.deadlineTimestamp
          : null,
      startedAt: typeof parsed.startedAt === 'number' ? parsed.startedAt : Date.now(),
      submittedAt: typeof parsed.submittedAt === 'number' ? parsed.submittedAt : null,
      elapsedSeconds:
        typeof parsed.elapsedSeconds === 'number' && Number.isFinite(parsed.elapsedSeconds)
          ? Math.max(0, Math.floor(parsed.elapsedSeconds))
          : 0,
      isFinished: Boolean(parsed.isFinished),
      reduceMotion: Boolean(parsed.reduceMotion),
    };
  } catch {
    return null;
  }
}

export function saveProgress(progress: SavedProgress): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
