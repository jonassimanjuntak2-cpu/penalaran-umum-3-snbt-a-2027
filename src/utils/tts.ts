export interface SpeechSegment {
  text: string;
  lang: 'id-ID' | 'en-US';
}

const ENGLISH_TERMS = [
  'doomscrolling',
  'startup',
  'distributor',
  'green tea',
  'longitudinal',
  'confounding variable',
  'logical foresight',
  'bootcamp',
  'machine learning',
  'frozen food',
  'project-based learning',
  'pjbl',
  'smart-mobility',
  'overthinking',
  'protab',
];

const ENGLISH_COMMON_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'based',
  'project',
  'learning',
  'green',
  'tea',
  'frozen',
  'food',
  'machine',
  'logical',
  'foresight',
  'confounding',
  'variable',
  'longitudinal',
  'startup',
  'bootcamp',
  'doomscrolling',
  'smart',
  'mobility',
  'distributor',
]);

/**
 * Splits mixed Indonesian/English text into contiguous speech segments so Web Speech API
 * switches voices between id-ID and en-US per phrase/segment.
 */
export function splitBilingualSegments(input: string): SpeechSegment[] {
  const cleaned = input.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  // Build regex matching known English multi-word terms cleanly
  const escaped = ENGLISH_TERMS.slice()
    .sort((a, b) => b.length - a.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const termRegex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');

  const rawParts: SpeechSegment[] = [];
  let lastIndex = 0;

  for (const match of cleaned.matchAll(termRegex)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      const idChunk = cleaned.slice(lastIndex, start).trim();
      if (idChunk) {
        rawParts.push({ text: idChunk, lang: detectChunkLang(idChunk) });
      }
    }
    rawParts.push({ text: match[0], lang: 'en-US' });
    lastIndex = start + match[0].length;
  }

  if (lastIndex < cleaned.length) {
    const tail = cleaned.slice(lastIndex).trim();
    if (tail) {
      rawParts.push({ text: tail, lang: detectChunkLang(tail) });
    }
  }

  // Merge adjacent segments of the same language
  const merged: SpeechSegment[] = [];
  for (const part of rawParts) {
    const prev = merged[merged.length - 1];
    if (prev && prev.lang === part.lang) {
      prev.text = `${prev.text} ${part.text}`;
    } else {
      merged.push({ ...part });
    }
  }

  return merged;
}

function detectChunkLang(text: string): 'id-ID' | 'en-US' {
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'id-ID';
  const enHits = words.filter((w) => ENGLISH_COMMON_WORDS.has(w)).length;
  return enHits >= 2 && enHits / words.length >= 0.45 ? 'en-US' : 'id-ID';
}

export interface NarratorCallbacks {
  onStateChange: (state: 'idle' | 'playing' | 'paused') => void;
  onNotice: (notice: string | null) => void;
}

export class BilingualNarrator {
  private queue: SpeechSegment[] = [];
  private currentIndex = 0;
  private rate = 1.0;
  private isPaused = false;
  private activeSessionId = 0;
  private callbacks: NarratorCallbacks;

  constructor(callbacks: NarratorCallbacks) {
    this.callbacks = callbacks;
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public setRate(rate: number): void {
    this.rate = Math.max(0.75, Math.min(1.6, rate));
  }

  private pickVoice(lang: 'id-ID' | 'en-US'): { voice: SpeechSynthesisVoice | null; fallbackNotice: string | null } {
    if (!this.isSupported()) return { voice: null, fallbackNotice: null };
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return { voice: null, fallbackNotice: null };

    if (lang === 'id-ID') {
      const exact = voices.find((v) => v.lang.toLowerCase() === 'id-id');
      if (exact) return { voice: exact, fallbackNotice: null };
      const prefix = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
      if (prefix) return { voice: prefix, fallbackNotice: null };
      const ms = voices.find((v) => v.lang.toLowerCase().startsWith('ms'));
      if (ms) {
        return {
          voice: ms,
          fallbackNotice: 'Suara id-ID tidak tersedia di perangkat; memakai suara Melayu terdekat.',
        };
      }
      return {
        voice: voices[0],
        fallbackNotice: 'Suara id-ID tidak tersedia di perangkat; memakai suara bawaan browser.',
      };
    }

    // English preference: en-US, then en-GB, then any en-*
    const enUS = voices.find((v) => v.lang.toLowerCase() === 'en-us');
    if (enUS) return { voice: enUS, fallbackNotice: null };
    const enGB = voices.find((v) => v.lang.toLowerCase() === 'en-gb');
    if (enGB) return { voice: enGB, fallbackNotice: null };
    const enAny = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (enAny) return { voice: enAny, fallbackNotice: null };
    return {
      voice: voices[0],
      fallbackNotice: 'Suara Bahasa Inggris tidak tersedia; memakai suara bawaan perangkat.',
    };
  }

  public speak(fullText: string): void {
    if (!this.isSupported()) {
      this.callbacks.onNotice('Browser Anda belum mendukung fitur narator Web Speech API.');
      this.callbacks.onStateChange('idle');
      return;
    }

    this.stop();
    const segments = splitBilingualSegments(fullText);
    if (segments.length === 0) {
      this.callbacks.onStateChange('idle');
      return;
    }

    this.queue = segments;
    this.currentIndex = 0;
    this.isPaused = false;
    this.activeSessionId += 1;
    this.callbacks.onStateChange('playing');
    this.playNext(this.activeSessionId);
  }

  private playNext(sessionId: number): void {
    if (sessionId !== this.activeSessionId) return;
    if (this.currentIndex >= this.queue.length) {
      this.callbacks.onStateChange('idle');
      return;
    }

    const segment = this.queue[this.currentIndex];
    const utterance = new SpeechSynthesisUtterance(segment.text);
    const { voice, fallbackNotice } = this.pickVoice(segment.lang);

    utterance.lang = segment.lang;
    utterance.rate = this.rate;
    if (voice) {
      utterance.voice = voice;
    }
    if (fallbackNotice) {
      this.callbacks.onNotice(fallbackNotice);
    }

    utterance.onend = () => {
      if (sessionId !== this.activeSessionId) return;
      this.currentIndex += 1;
      this.playNext(sessionId);
    };

    utterance.onerror = () => {
      if (sessionId !== this.activeSessionId) return;
      this.callbacks.onStateChange('idle');
    };

    window.speechSynthesis.speak(utterance);
  }

  public togglePause(): void {
    if (!this.isSupported()) return;
    if (this.isPaused) {
      window.speechSynthesis.resume();
      this.isPaused = false;
      this.callbacks.onStateChange('playing');
    } else if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      this.isPaused = true;
      this.callbacks.onStateChange('paused');
    }
  }

  public stop(): void {
    this.activeSessionId += 1;
    this.queue = [];
    this.currentIndex = 0;
    this.isPaused = false;
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
    this.callbacks.onStateChange('idle');
  }
}
