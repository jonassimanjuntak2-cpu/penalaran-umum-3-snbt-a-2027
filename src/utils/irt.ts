import { OptionKey, Question, ReasoningCategory, IRTResult, CategoryBreakdown } from '../types/exam';

/** Standard logistic probability under the 2PL IRT model */
export function irt2PLProbability(theta: number, a: number, b: number): number {
  const z = Math.max(-20, Math.min(20, a * (theta - b)));
  return 1 / (1 + Math.exp(-z));
}

/**
 * Estimates latent ability (theta) using 2PL IRT Maximum A Posteriori (MAP)
 * with a standard normal prior N(0, 1).
 * The Gaussian prior guarantees strict concavity and finite convergence even when
 * all answers are correct, all are wrong, or all are blank.
 */
export function estimateThetaMAP(
  questions: Pick<Question, 'id' | 'correctKey' | 'irtA' | 'irtB'>[],
  answers: Record<number, OptionKey>
): { theta: number; standardError: number } {
  if (questions.length === 0) {
    return { theta: 0, standardError: 1 };
  }

  let theta = 0;
  const maxIterations = 25;
  const minTheta = -3.5;
  const maxTheta = 3.5;

  for (let iter = 0; iter < maxIterations; iter++) {
    // Log-prior derivatives for N(0, 1): d/dtheta = -theta, d2/dtheta2 = -1
    let firstDeriv = -theta;
    let secondDeriv = -1;

    for (const q of questions) {
      const a = Number.isFinite(q.irtA) && q.irtA > 0 ? q.irtA : 1.0;
      const b = Number.isFinite(q.irtB) ? q.irtB : 0.0;
      const isCorrect = answers[q.id] === q.correctKey ? 1 : 0;
      const p = irt2PLProbability(theta, a, b);

      firstDeriv += a * (isCorrect - p);
      secondDeriv -= a * a * p * (1 - p);
    }

    // Damped Newton-Raphson step (always finite because secondDeriv <= -1)
    const step = firstDeriv / Math.abs(secondDeriv);
    const boundedStep = Math.max(-1.0, Math.min(1.0, step));
    theta = Math.max(minTheta, Math.min(maxTheta, theta + boundedStep));

    if (Math.abs(boundedStep) < 1e-5) {
      break;
    }
  }

  // Posterior information at MAP estimate: I(theta) + 1
  let info = 1;
  for (const q of questions) {
    const a = Number.isFinite(q.irtA) && q.irtA > 0 ? q.irtA : 1.0;
    const b = Number.isFinite(q.irtB) ? q.irtB : 0.0;
    const p = irt2PLProbability(theta, a, b);
    info += a * a * p * (1 - p);
  }

  const standardError = Number((1 / Math.sqrt(Math.max(info, 1))).toFixed(3));
  return {
    theta: Number.isFinite(theta) ? theta : 0,
    standardError: Number.isFinite(standardError) ? standardError : 1,
  };
}

/**
 * Converts theta in [-3.0, +3.0] linearly to [200, 800] practice IRT scale,
 * clamped safely so output is always an integer in [200, 800].
 */
export function thetaToPracticeScore(theta: number): number {
  if (!Number.isFinite(theta)) {
    return 500;
  }
  // Map theta = 0 -> 500, theta = -3 -> 200, theta = +3 -> 800 (100 points per SD)
  const raw = 500 + theta * 100;
  return Math.round(Math.max(200, Math.min(800, raw)));
}

export function getScoreBandLabel(score: number): string {
  if (score >= 700) return 'Sangat Kompetitif';
  if (score >= 620) return 'Kuat & Siap Bersaing';
  if (score >= 530) return 'Berkembang Baik';
  if (score >= 440) return 'Cukup, Perlu Penguatan';
  return 'Fondasi Awal — Terus Berlatih';
}

function buildRecommendations(breakdown: CategoryBreakdown[], blankCount: number): string[] {
  const tips: string[] = [];

  if (blankCount >= 5) {
    tips.push(
      `Masih terdapat ${blankCount} soal kosong. Latih manajemen waktu 60 detik per soal dengan menandai soal panjang sebagai ragu-ragu lalu kembali di akhir.`
    );
  }

  const sortedWeak = [...breakdown].sort((a, b) => a.accuracy - b.accuracy);
  const weakAreas = sortedWeak.filter((c) => c.accuracy < 75).slice(0, 2);

  for (const area of weakAreas) {
    switch (area.category) {
      case 'Penalaran Deduktif':
        tips.push(
          `Perkuat ${area.category} (akurasi ${area.accuracy}%): kuasai aturan kontraposisi (P → Q ≡ ¬Q → ¬P), hukum De Morgan, dan hindari jebakan afirmasi konsekuen.`
        );
        break;
      case 'Penalaran Induktif':
        tips.push(
          `Perkuat ${area.category} (akurasi ${area.accuracy}%): fokus pada batasan kata seperti "sebagian", "umumnya", dan "mungkin" agar tidak menarik kesimpulan melampaui teks.`
        );
        break;
      case 'Evaluasi Argumen':
        tips.push(
          `Perkuat ${area.category} (akurasi ${area.accuracy}%): pisahkan efek samping yang tidak relevan dari bukti yang benar-benar menggugurkan klaim utama atau memunculkan variabel pengganggu.`
        );
        break;
      case 'Penalaran Analitik':
        tips.push(
          `Perkuat ${area.category} (akurasi ${area.accuracy}%): latih pemetaan struktur urutan, kecukupan data, dan pencocokan pola bahasa buatan secara sistematis dengan coretan ringkas.`
        );
        break;
      case 'Penalaran Kuantitatif':
        tips.push(
          `Perkuat ${area.category} (akurasi ${area.accuracy}%): selalu cek satuan, basis pembagi persentase, serta baca ulang apakah soal menanyakan nilai tambahan atau nilai total.`
        );
        break;
    }
  }

  if (tips.length === 0) {
    tips.push(
      'Penguasaan lintas kategori sudah sangat merata! Pertahankan akurasi dengan simulasi berbatas waktu 30 menit dan bedah alasan distraktor tersulit.'
    );
  }

  return tips;
}

export function calculateIRTResult(
  questions: Question[],
  answers: Record<number, OptionKey>,
  elapsedSeconds: number
): IRTResult {
  let correctCount = 0;
  let wrongCount = 0;
  let blankCount = 0;

  const categoryMap = new Map<
    ReasoningCategory,
    { total: number; correct: number; wrong: number; blank: number }
  >();

  for (const q of questions) {
    const existing = categoryMap.get(q.category) ?? {
      total: 0,
      correct: 0,
      wrong: 0,
      blank: 0,
    };
    existing.total += 1;

    const chosen = answers[q.id];
    if (!chosen) {
      blankCount += 1;
      existing.blank += 1;
    } else if (chosen === q.correctKey) {
      correctCount += 1;
      existing.correct += 1;
    } else {
      wrongCount += 1;
      existing.wrong += 1;
    }

    categoryMap.set(q.category, existing);
  }

  const { theta, standardError } = estimateThetaMAP(questions, answers);
  const score = thetaToPracticeScore(theta);
  const totalQuestions = questions.length;
  const accuracyPercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const categoryBreakdown: CategoryBreakdown[] = Array.from(categoryMap.entries()).map(
    ([category, stats]) => ({
      category,
      total: stats.total,
      correct: stats.correct,
      wrong: stats.wrong,
      blank: stats.blank,
      accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    })
  );

  const safeElapsed = Number.isFinite(elapsedSeconds) && elapsedSeconds >= 0 ? Math.round(elapsedSeconds) : 0;

  return {
    theta: Number(theta.toFixed(3)),
    score,
    standardError,
    totalQuestions,
    correctCount,
    wrongCount,
    blankCount,
    accuracyPercent,
    elapsedSeconds: safeElapsed,
    categoryBreakdown,
    recommendations: buildRecommendations(categoryBreakdown, blankCount),
    bandLabel: getScoreBandLabel(score),
  };
}

export function formatTimeMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
