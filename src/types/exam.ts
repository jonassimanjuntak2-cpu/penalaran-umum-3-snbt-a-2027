export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export type ExamMode = 'practice' | 'tryout';

export type ReasoningCategory =
  | 'Penalaran Deduktif'
  | 'Penalaran Induktif'
  | 'Evaluasi Argumen'
  | 'Penalaran Analitik'
  | 'Penalaran Kuantitatif';

export interface OptionItem {
  key: OptionKey;
  text: string;
}

export interface EvalTableStimulus {
  type: 'eval-table';
  title: string;
  colTrueLabel: string;
  colFalseLabel: string;
  rows: {
    id: string;
    statement: string;
  }[];
  correctPattern: string;
}

export interface StatementListStimulus {
  type: 'statement-list';
  title: string;
  items: {
    num: number;
    text: string;
  }[];
}

export interface CipherStimulus {
  type: 'cipher';
  title: string;
  examples: {
    indonesian: string;
    code: string;
  }[];
  targetIndonesian: string;
}

export interface BarChartStimulus {
  type: 'bar-chart';
  title: string;
  subtitle: string;
  xLabel: string;
  yLabel: string;
  unit: string;
  yMax: number;
  yStep: number;
  series: {
    key: string;
    label: string;
    color: string;
  }[];
  data: {
    label: string;
    values: Record<string, number>;
  }[];
}

export interface ScatterPlotStimulus {
  type: 'scatter-plot';
  title: string;
  subtitle: string;
  xLabel: string;
  yLabel: string;
  xMax: number;
  yMax: number;
  xStep: number;
  yStep: number;
  xUnit: string;
  yUnit: string;
  points: {
    label: string;
    x: number;
    y: number;
    color: string;
  }[];
}

export interface DataTableStimulus {
  type: 'data-table';
  title: string;
  subtitle: string;
  headers: string[];
  rows: {
    label: string;
    cells: (string | number)[];
  }[];
}

export interface LineChartStimulus {
  type: 'line-chart';
  title: string;
  subtitle: string;
  xLabel: string;
  yLabel: string;
  yMax: number;
  yStep: number;
  categories: string[];
  series: {
    name: string;
    color: string;
    marker: 'circle' | 'diamond' | 'square';
    values: number[];
  }[];
}

export interface MathExpressionStimulus {
  type: 'math-expression';
  title: string;
  expression: string;
  note?: string;
}

export interface SequenceStimulus {
  type: 'sequence';
  title: string;
  terms: (number | string)[];
  unitLabel: string;
}

export type VisualStimulus =
  | EvalTableStimulus
  | StatementListStimulus
  | CipherStimulus
  | BarChartStimulus
  | ScatterPlotStimulus
  | DataTableStimulus
  | LineChartStimulus
  | MathExpressionStimulus
  | SequenceStimulus;

export interface Explanation {
  summary: string;
  steps: string[];
  fastTrick: string;
  whyCorrect: string;
  distractorNotes: {
    option: OptionKey;
    reason: string;
  }[];
  conclusion: string;
}

export interface WavePalette {
  name: string;
  c1: string;
  c2: string;
  c3: string;
  glow: string;
  badgeBg: string;
  badgeText: string;
}

export interface Question {
  id: number;
  number: number;
  category: ReasoningCategory;
  stimulusTypeLabel: string;
  stimulusParagraphs: string[];
  visualStimulus?: VisualStimulus;
  prompt: string;
  options: OptionItem[];
  correctKey: OptionKey;
  /** 2PL IRT discrimination parameter (a > 0) */
  irtA: number;
  /** 2PL IRT difficulty parameter (b, typically -2.0 to +2.5) */
  irtB: number;
  difficultyLabel: 'Menengah' | 'Sulit' | 'HOTS Tinggi';
  explanation: Explanation;
}

export interface SavedProgress {
  version: number;
  participantName: string;
  mode: ExamMode;
  currentIndex: number;
  answers: Record<number, OptionKey>;
  checkedPractice: Record<number, boolean>;
  flagged: Record<number, boolean>;
  /** Scratchpad table marks for Q4 (rowId -> 'B' | 'S') */
  evalScratchpad: Record<string, 'B' | 'S'>;
  durationMinutes: number;
  remainingSeconds: number;
  deadlineTimestamp: number | null;
  startedAt: number;
  submittedAt: number | null;
  elapsedSeconds: number;
  isFinished: boolean;
  reduceMotion: boolean;
}

export interface CategoryBreakdown {
  category: ReasoningCategory;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  accuracy: number;
}

export interface IRTResult {
  theta: number;
  score: number;
  standardError: number;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  accuracyPercent: number;
  elapsedSeconds: number;
  categoryBreakdown: CategoryBreakdown[];
  recommendations: string[];
  bandLabel: string;
}
