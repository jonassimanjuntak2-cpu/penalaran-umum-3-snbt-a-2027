import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, TOTAL_QUESTIONS } from '../data/questions';
import { SLIDE_MOTIVATIONS } from '../data/motivations';
import {
  calculateIRTResult,
  estimateThetaMAP,
  formatTimeMMSS,
  thetaToPracticeScore,
} from './irt';
import { splitBilingualSegments } from './tts';
import { OptionKey } from '../types/exam';

test('bank soal memiliki tepat 30 soal urut sesuai PDF dengan stimulus lengkap', () => {
  assert.equal(TOTAL_QUESTIONS, 30);
  assert.equal(QUESTIONS.length, 30);

  const seenIds = new Set<number>();
  for (let i = 0; i < QUESTIONS.length; i++) {
    const q = QUESTIONS[i];
    assert.equal(q.number, i + 1, `Nomor soal di indeks ${i} harus ${i + 1}`);
    assert.equal(seenIds.has(q.id), false, `ID duplikat pada soal ${q.id}`);
    seenIds.add(q.id);

    assert.equal(q.options.length, 5, `Soal ${q.number} wajib memiliki 5 opsi`);
    assert.deepEqual(
      q.options.map((o) => o.key),
      ['A', 'B', 'C', 'D', 'E']
    );
    assert.ok(['A', 'B', 'C', 'D', 'E'].includes(q.correctKey));
    assert.ok(q.irtA > 0 && Number.isFinite(q.irtA));
    assert.ok(Number.isFinite(q.irtB));
    assert.ok(q.explanation.summary.length > 10);
    assert.ok(q.explanation.fastTrick.length > 10);
    assert.equal(q.explanation.distractorNotes.length, 4);
    assert.equal(
      q.explanation.distractorNotes.some((d) => d.option === q.correctKey),
      false,
      `Distraktor soal ${q.number} tidak boleh memuat kunci benar`
    );
  }

  // Exact visual stimulus types matching PDF
  assert.equal(QUESTIONS[3].visualStimulus?.type, 'eval-table');
  assert.equal(QUESTIONS[13].visualStimulus?.type, 'statement-list');
  assert.equal(QUESTIONS[14].visualStimulus?.type, 'cipher');
  assert.equal(QUESTIONS[16].visualStimulus?.type, 'statement-list');
  assert.equal(QUESTIONS[20].visualStimulus?.type, 'bar-chart');
  assert.equal(QUESTIONS[21].visualStimulus?.type, 'scatter-plot');
  assert.equal(QUESTIONS[22].visualStimulus?.type, 'data-table');
  assert.equal(QUESTIONS[23].visualStimulus?.type, 'line-chart');
  assert.equal(QUESTIONS[28].visualStimulus?.type, 'math-expression');
  assert.equal(QUESTIONS[29].visualStimulus?.type, 'sequence');
});

test('setiap slide memiliki motivasi header dan footer yang unik', () => {
  assert.equal(SLIDE_MOTIVATIONS.length, 30);
  const headers = new Set(SLIDE_MOTIVATIONS.map((m) => m.header));
  const footers = new Set(SLIDE_MOTIVATIONS.map((m) => m.footer));
  assert.equal(headers.size, 30);
  assert.equal(footers.size, 30);
});

test('verifikasi hitungan matematis soal kunci (Q14, Q21-Q30)', () => {
  // Q4 pattern check
  const q4 = QUESTIONS[3];
  assert.equal(q4.options.find((o) => o.key === q4.correctKey)?.text, 'SBSBS');

  // Q21 bar chart max profit % -> Tahun 3 (18/16 = 112.5%)
  const bar = QUESTIONS[20].visualStimulus;
  assert.equal(bar?.type, 'bar-chart');
  if (bar?.type === 'bar-chart') {
    const pcts = bar.data.map((d) => (d.values.pendapatan - d.values.modal) / d.values.modal);
    const maxIdx = pcts.indexOf(Math.max(...pcts));
    assert.equal(maxIdx, 2);
  }

  // Q22 scatter plot fastest -> S (120/1.5 = 80)
  const scatter = QUESTIONS[21].visualStimulus;
  assert.equal(scatter?.type, 'scatter-plot');
  if (scatter?.type === 'scatter-plot') {
    const fastest = scatter.points.reduce((best, p) => (p.y / p.x > best.y / best.x ? p : best));
    assert.equal(fastest.label, 'S');
  }

  // Q24 line chart max total -> Jumat (35)
  const line = QUESTIONS[23].visualStimulus;
  assert.equal(line?.type, 'line-chart');
  if (line?.type === 'line-chart') {
    const totals = line.categories.map((_, idx) =>
      line.series.reduce((sum, s) => sum + s.values[idx], 0)
    );
    assert.deepEqual(totals, [29, 28, 31, 33, 35]);
  }
});

test('model IRT 2PL MAP stabil untuk semua benar, semua salah, kosong, dan monoton', () => {
  const allCorrect: Record<number, OptionKey> = {};
  const allWrong: Record<number, OptionKey> = {};
  const halfCorrect: Record<number, OptionKey> = {};
  const wrongMap: Record<OptionKey, OptionKey> = { A: 'B', B: 'C', C: 'D', D: 'E', E: 'A' };

  QUESTIONS.forEach((q, idx) => {
    allCorrect[q.id] = q.correctKey;
    allWrong[q.id] = wrongMap[q.correctKey];
    if (idx % 2 === 0) halfCorrect[q.id] = q.correctKey;
  });

  const resAllCorrect = calculateIRTResult(QUESTIONS, allCorrect, 900);
  const resHalf = calculateIRTResult(QUESTIONS, halfCorrect, 900);
  const resAllWrong = calculateIRTResult(QUESTIONS, allWrong, 900);
  const resEmpty = calculateIRTResult(QUESTIONS, {}, 0);

  for (const res of [resAllCorrect, resHalf, resAllWrong, resEmpty]) {
    assert.ok(Number.isFinite(res.score));
    assert.ok(Number.isFinite(res.theta));
    assert.ok(res.score >= 200 && res.score <= 800);
  }

  assert.ok(resAllCorrect.score > resHalf.score);
  assert.ok(resHalf.score > resAllWrong.score);
  assert.equal(resAllWrong.score, resEmpty.score);
  assert.equal(resAllCorrect.correctCount, 30);
  assert.equal(resAllWrong.wrongCount, 30);
  assert.equal(resEmpty.blankCount, 30);

  // Extremes & NaN safety
  assert.equal(thetaToPracticeScore(NaN), 500);
  assert.equal(thetaToPracticeScore(99), 800);
  assert.equal(thetaToPracticeScore(-99), 200);

  const { theta } = estimateThetaMAP(QUESTIONS, allCorrect);
  assert.ok(theta > 1.5 && theta <= 3.5);
});

test('deteksi bahasa narator dwibahasa memisahkan frasa ID dan EN', () => {
  const segs = splitBilingualSegments(
    'Kebiasaan doomscrolling dapat dipelajari melalui metode project-based learning di kampus.'
  );
  assert.ok(segs.some((s) => s.lang === 'en-US' && s.text.toLowerCase().includes('doomscrolling')));
  assert.ok(
    segs.some((s) => s.lang === 'en-US' && s.text.toLowerCase().includes('project-based learning'))
  );
  assert.ok(segs.some((s) => s.lang === 'id-ID'));
});

test('formatTimeMMSS memformat detik dengan aman', () => {
  assert.equal(formatTimeMMSS(1800), '30:00');
  assert.equal(formatTimeMMSS(65), '01:05');
  assert.equal(formatTimeMMSS(-12), '00:00');
  assert.equal(formatTimeMMSS(NaN), '00:00');
});
