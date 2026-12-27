import { useState } from 'react';
import {
  BarChartStimulus,
  CipherStimulus,
  DataTableStimulus,
  EvalTableStimulus,
  LineChartStimulus,
  MathExpressionStimulus,
  ScatterPlotStimulus,
  SequenceStimulus,
  StatementListStimulus,
  VisualStimulus,
} from '../types/exam';

interface StimulusVisualProps {
  stimulus: VisualStimulus;
  evalScratchpad?: Record<string, 'B' | 'S'>;
  onToggleEval?: (rowId: string, value: 'B' | 'S') => void;
}

function EvalTableView({
  stimulus,
  evalScratchpad = {},
  onToggleEval,
}: {
  stimulus: EvalTableStimulus;
  evalScratchpad?: Record<string, 'B' | 'S'>;
  onToggleEval?: (rowId: string, value: 'B' | 'S') => void;
}) {
  const currentCode = stimulus.rows.map((r) => evalScratchpad[r.id] ?? '·').join('');
  const hasAnyMark = stimulus.rows.some((r) => evalScratchpad[r.id]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
        <h3 className="font-display text-sm font-semibold text-slate-900">{stimulus.title}</h3>
        <span className="font-mono-tabular text-xs text-slate-600">
          Coretan pola: <strong className="text-slate-900 tracking-widest">{currentCode}</strong>
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[520px]">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-700">
              <th className="py-2.5 px-4">Pernyataan</th>
              <th className="py-2.5 px-3 text-center w-32 border-l border-slate-200">
                {stimulus.colTrueLabel}
              </th>
              <th className="py-2.5 px-3 text-center w-32 border-l border-slate-200">
                {stimulus.colFalseLabel}
              </th>
            </tr>
          </thead>
          <tbody>
            {stimulus.rows.map((row, idx) => {
              const marked = evalScratchpad[row.id];
              return (
                <tr
                  key={row.id}
                  className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}
                >
                  <td className="py-3 px-4 text-sm leading-relaxed text-slate-800 border-b border-slate-100">
                    <span className="font-mono-tabular text-xs font-semibold text-slate-400 mr-2">
                      {idx + 1}.
                    </span>
                    {row.statement}
                  </td>
                  <td className="py-2 px-2 text-center border-b border-l border-slate-100">
                    <button
                      type="button"
                      onClick={() => onToggleEval?.(row.id, 'B')}
                      aria-label={`Tandai pernyataan ${idx + 1} sebagai Memperlemah (B)`}
                      aria-pressed={marked === 'B'}
                      className={`w-10 h-10 mx-auto rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                        marked === 'B'
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'bg-white border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-600'
                      }`}
                    >
                      {marked === 'B' ? 'B' : '○'}
                    </button>
                  </td>
                  <td className="py-2 px-2 text-center border-b border-l border-slate-100">
                    <button
                      type="button"
                      onClick={() => onToggleEval?.(row.id, 'S')}
                      aria-label={`Tandai pernyataan ${idx + 1} sebagai Tidak Memperlemah (S)`}
                      aria-pressed={marked === 'S'}
                      className={`w-10 h-10 mx-auto rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                        marked === 'S'
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-white border-slate-200 text-slate-400 hover:border-blue-300 hover:text-blue-600'
                      }`}
                    >
                      {marked === 'S' ? 'S' : '○'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-xs text-slate-500">
        {hasAnyMark
          ? 'Coretan di atas membantu menyusun urutan; tetap pilih opsi A–E sebagai jawaban akhir Anda.'
          : 'Opsional: klik kolom B atau S sebagai coretan bantu sebelum memilih opsi A–E.'}
      </div>
    </div>
  );
}

function StatementListView({ stimulus }: { stimulus: StatementListStimulus }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <h3 className="font-display text-sm font-semibold text-slate-900 mb-3">{stimulus.title}</h3>
      <ol className="space-y-2.5">
        {stimulus.items.map((item) => (
          <li key={item.num} className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-slate-800">
            <span className="font-mono-tabular shrink-0 w-6 h-6 rounded-md bg-white border border-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center mt-0.5">
              {item.num}
            </span>
            <span>{item.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CipherView({ stimulus }: { stimulus: CipherStimulus }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
        <h3 className="font-display text-sm font-semibold text-slate-900">{stimulus.title}</h3>
      </div>
      <div className="divide-y divide-slate-100">
        {stimulus.examples.map((ex, i) => (
          <div key={i} className="grid sm:grid-cols-2 gap-1.5 sm:gap-4 px-4 py-3 text-sm">
            <div className="font-medium text-slate-800">{ex.indonesian}</div>
            <div className="font-mono text-blue-700 font-medium">{ex.code}</div>
          </div>
        ))}
        <div className="grid sm:grid-cols-2 gap-1.5 sm:gap-4 px-4 py-3.5 bg-amber-50/60 text-sm">
          <div className="font-semibold text-slate-900">{stimulus.targetIndonesian}</div>
          <div className="font-mono font-bold text-amber-800">? ? ? ?</div>
        </div>
      </div>
    </div>
  );
}

function BarChartView({ stimulus }: { stimulus: BarChartStimulus }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const width = 560;
  const height = 300;
  const padL = 56;
  const padR = 24;
  const padT = 26;
  const padB = 52;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const ticks: number[] = [];
  for (let v = 0; v <= stimulus.yMax; v += stimulus.yStep) ticks.push(v);

  const groupW = plotW / stimulus.data.length;
  const barW = Math.min(28, (groupW - 22) / stimulus.series.length);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
            {stimulus.title}
          </h3>
          <p className="text-xs text-slate-500">{stimulus.subtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-700">
          {stimulus.series.map((s) => (
            <div key={s.key} className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: s.color }} />
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={stimulus.title}
      >
        {/* Grid lines & Y ticks */}
        {ticks.map((t) => {
          const y = padT + plotH - (t / stimulus.yMax) * plotH;
          return (
            <g key={t}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke={t === 0 ? '#64748b' : '#e2e8f0'}
                strokeWidth={t === 0 ? 1.5 : 1}
              />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-600 text-[11px] font-mono-tabular"
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* Y-axis label */}
        <text
          x={16}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${padT + plotH / 2})`}
          className="fill-slate-700 text-[11px] font-semibold"
        >
          {stimulus.yLabel}
        </text>

        {/* X-axis label */}
        <text
          x={padL + plotW / 2}
          y={height - 10}
          textAnchor="middle"
          className="fill-slate-700 text-[11px] font-semibold"
        >
          {stimulus.xLabel}
        </text>

        {/* Bars */}
        {stimulus.data.map((d, idx) => {
          const groupX = padL + idx * groupW;
          const totalBarsW = stimulus.series.length * barW + (stimulus.series.length - 1) * 6;
          const startX = groupX + (groupW - totalBarsW) / 2;
          const isHovered = hoverIdx === idx;

          return (
            <g
              key={d.label}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              {isHovered && (
                <rect
                  x={groupX + 6}
                  y={padT}
                  width={groupW - 12}
                  height={plotH}
                  rx={6}
                  fill="#f1f5f9"
                />
              )}
              {stimulus.series.map((s, sIdx) => {
                const val = d.values[s.key] ?? 0;
                const h = (val / stimulus.yMax) * plotH;
                const x = startX + sIdx * (barW + 6);
                const y = padT + plotH - h;
                return (
                  <g key={s.key}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={h}
                      rx={4}
                      fill={s.color}
                      opacity={hoverIdx === null || isHovered ? 0.94 : 0.65}
                    />
                    <text
                      x={x + barW / 2}
                      y={y - 6}
                      textAnchor="middle"
                      className="fill-slate-800 text-[11px] font-semibold font-mono-tabular"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
              <text
                x={groupX + groupW / 2}
                y={padT + plotH + 18}
                textAnchor="middle"
                className="fill-slate-700 text-[11px] font-medium"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hoverIdx !== null && (
        <div className="mt-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex flex-wrap gap-3 font-mono-tabular">
          <strong className="font-sans text-slate-900">{stimulus.data[hoverIdx].label}</strong>
          {stimulus.series.map((s) => (
            <span key={s.key}>
              {s.label}: <strong>{stimulus.data[hoverIdx].values[s.key]}</strong> {stimulus.unit}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function ScatterPlotView({ stimulus }: { stimulus: ScatterPlotStimulus }) {
  const [activePoint, setActivePoint] = useState<string | null>(null);
  const width = 560;
  const height = 310;
  const padL = 62;
  const padR = 28;
  const padT = 26;
  const padB = 50;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xTicks: number[] = [];
  for (let x = 0; x <= stimulus.xMax; x += stimulus.xStep) xTicks.push(x);
  const yTicks: number[] = [];
  for (let y = 0; y <= stimulus.yMax; y += stimulus.yStep) yTicks.push(y);

  const selected = stimulus.points.find((p) => p.label === activePoint) ?? null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3">
        <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
          {stimulus.title}
        </h3>
        <p className="text-xs text-slate-500">{stimulus.subtitle}</p>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={stimulus.title}
      >
        {/* Vertical grid & X ticks */}
        {xTicks.map((t) => {
          const x = padL + (t / stimulus.xMax) * plotW;
          return (
            <g key={`x-${t}`}>
              <line
                x1={x}
                x2={x}
                y1={padT}
                y2={padT + plotH}
                stroke={t === 0 ? '#64748b' : '#e2e8f0'}
                strokeWidth={t === 0 ? 1.5 : 1}
              />
              <text
                x={x}
                y={padT + plotH + 18}
                textAnchor="middle"
                className="fill-slate-600 text-[11px] font-mono-tabular"
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* Horizontal grid & Y ticks */}
        {yTicks.map((t) => {
          const y = padT + plotH - (t / stimulus.yMax) * plotH;
          return (
            <g key={`y-${t}`}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke={t === 0 ? '#64748b' : '#e2e8f0'}
                strokeWidth={t === 0 ? 1.5 : 1}
              />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-600 text-[11px] font-mono-tabular"
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* Axis labels */}
        <text
          x={padL + plotW / 2}
          y={height - 10}
          textAnchor="middle"
          className="fill-slate-700 text-[11px] font-semibold"
        >
          {stimulus.xLabel}
        </text>
        <text
          x={16}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${padT + plotH / 2})`}
          className="fill-slate-700 text-[11px] font-semibold"
        >
          {stimulus.yLabel}
        </text>

        {/* Data points */}
        {stimulus.points.map((pt) => {
          const cx = padL + (pt.x / stimulus.xMax) * plotW;
          const cy = padT + plotH - (pt.y / stimulus.yMax) * plotH;
          const isAct = activePoint === pt.label;
          return (
            <g
              key={pt.label}
              onMouseEnter={() => setActivePoint(pt.label)}
              onMouseLeave={() => setActivePoint(null)}
              onClick={() => setActivePoint(isAct ? null : pt.label)}
              className="cursor-pointer"
            >
              {isAct && (
                <>
                  <line
                    x1={padL}
                    x2={cx}
                    y1={cy}
                    y2={cy}
                    stroke={pt.color}
                    strokeDasharray="4 3"
                    strokeWidth={1.25}
                  />
                  <line
                    x1={cx}
                    x2={cx}
                    y1={cy}
                    y2={padT + plotH}
                    stroke={pt.color}
                    strokeDasharray="4 3"
                    strokeWidth={1.25}
                  />
                </>
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isAct ? 9 : 7}
                fill={pt.color}
                stroke="#ffffff"
                strokeWidth={2}
              />
              <text
                x={cx + 12}
                y={cy - 6}
                className="fill-slate-900 text-[12px] font-bold"
              >
                {pt.label}
              </text>
              <text
                x={cx + 12}
                y={cy + 9}
                className="fill-slate-500 text-[10px] font-mono-tabular"
              >
                ({String(pt.x).replace('.', ',')}, {pt.y})
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 font-mono-tabular">
        {selected ? (
          <span>
            <strong className="font-sans text-slate-900">Armada {selected.label}</strong>: Waktu{' '}
            <strong>{String(selected.x).replace('.', ',')} {stimulus.xUnit}</strong> · Jarak{' '}
            <strong>{selected.y} {stimulus.yUnit}</strong>
          </span>
        ) : (
          <span className="font-sans">Arahkan kursor atau klik titik untuk melihat garis koordinat tepat (tanpa membocorkan perhitungan kecepatan).</span>
        )}
      </div>
    </div>
  );
}

function DataTableView({ stimulus }: { stimulus: DataTableStimulus }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
        <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
          {stimulus.title}
        </h3>
        <p className="text-xs text-slate-500">{stimulus.subtitle}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-700">
              {stimulus.headers.map((h, i) => (
                <th
                  key={h}
                  className={`py-2.5 px-4 ${i > 0 ? 'text-center font-mono-tabular' : ''}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {stimulus.rows.map((row) => (
              <tr key={row.label} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3 px-4 text-sm font-medium text-slate-900">{row.label}</td>
                {row.cells.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className="py-3 px-4 text-center text-sm font-mono-tabular text-slate-800"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LineChartView({ stimulus }: { stimulus: LineChartStimulus }) {
  const [hoverCol, setHoverCol] = useState<number | null>(null);
  const width = 560;
  const height = 310;
  const padL = 54;
  const padR = 28;
  const padT = 26;
  const padB = 52;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const yTicks: number[] = [];
  for (let v = 0; v <= stimulus.yMax; v += stimulus.yStep) yTicks.push(v);

  const getX = (idx: number) =>
    stimulus.categories.length > 1
      ? padL + (idx / (stimulus.categories.length - 1)) * plotW
      : padL + plotW / 2;
  const getY = (val: number) => padT + plotH - (val / stimulus.yMax) * plotH;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
            {stimulus.title}
          </h3>
          <p className="text-xs text-slate-500">{stimulus.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700">
          {stimulus.series.map((s) => (
            <div key={s.name} className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="inline-block w-3 h-0.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span>{s.name}</span>
            </div>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={stimulus.title}
      >
        {/* Horizontal grid */}
        {yTicks.map((t) => {
          const y = getY(t);
          return (
            <g key={t}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke={t === 0 ? '#64748b' : '#e2e8f0'}
                strokeWidth={t === 0 ? 1.5 : 1}
              />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-600 text-[11px] font-mono-tabular"
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* Hover column guide */}
        {hoverCol !== null && (
          <line
            x1={getX(hoverCol)}
            x2={getX(hoverCol)}
            y1={padT}
            y2={padT + plotH}
            stroke="#cbd5e1"
            strokeDasharray="4 3"
            strokeWidth={1.5}
          />
        )}

        {/* Axis labels */}
        <text
          x={16}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${padT + plotH / 2})`}
          className="fill-slate-700 text-[11px] font-semibold"
        >
          {stimulus.yLabel}
        </text>
        <text
          x={padL + plotW / 2}
          y={height - 10}
          textAnchor="middle"
          className="fill-slate-700 text-[11px] font-semibold"
        >
          {stimulus.xLabel}
        </text>

        {/* Series paths */}
        {stimulus.series.map((s) => {
          const d = s.values
            .map((val, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx)} ${getY(val)}`)
            .join(' ');
          return (
            <g key={s.name}>
              <path d={d} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinejoin="round" />
              {s.values.map((val, idx) => {
                const cx = getX(idx);
                const cy = getY(val);
                const r = hoverCol === idx ? 6 : 4.5;
                if (s.marker === 'square') {
                  return (
                    <rect
                      key={idx}
                      x={cx - r}
                      y={cy - r}
                      width={r * 2}
                      height={r * 2}
                      fill={s.color}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                  );
                }
                if (s.marker === 'diamond') {
                  return (
                    <polygon
                      key={idx}
                      points={`${cx},${cy - r - 1} ${cx + r + 1},${cy} ${cx},${cy + r + 1} ${cx - r - 1},${cy}`}
                      fill={s.color}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                  );
                }
                return (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={s.color}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                );
              })}
            </g>
          );
        })}

        {/* X labels + hit zones */}
        {stimulus.categories.map((cat, idx) => {
          const x = getX(idx);
          const colW = plotW / Math.max(1, stimulus.categories.length - 1);
          return (
            <g
              key={cat}
              onMouseEnter={() => setHoverCol(idx)}
              onMouseLeave={() => setHoverCol(null)}
              className="cursor-pointer"
            >
              <rect
                x={Math.max(padL, x - colW / 2)}
                y={padT}
                width={colW}
                height={plotH + 26}
                fill="transparent"
              />
              <text
                x={x}
                y={padT + plotH + 18}
                textAnchor="middle"
                className={`text-[11px] font-medium ${hoverCol === idx ? 'fill-slate-900 font-bold' : 'fill-slate-700'}`}
              >
                {cat}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1">
        {hoverCol !== null ? (
          <>
            <strong className="text-slate-900">{stimulus.categories[hoverCol]}</strong>
            {stimulus.series.map((s) => (
              <span key={s.name} className="font-mono-tabular">
                {s.name}: <strong>{s.values[hoverCol]}</strong>
              </span>
            ))}
          </>
        ) : (
          <span>Arahkan kursor ke hari tertentu pada grafik untuk membaca nilai pasti ketiga seri.</span>
        )}
      </div>
    </div>
  );
}

function MathExpressionView({ stimulus }: { stimulus: MathExpressionStimulus }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-5 py-6 text-center">
      <div className="text-xs font-medium text-slate-500 mb-2">{stimulus.title}</div>
      <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
        {stimulus.expression}
      </div>
      {stimulus.note && <p className="mt-2 text-xs text-slate-600">{stimulus.note}</p>}
    </div>
  );
}

function SequenceView({ stimulus }: { stimulus: SequenceStimulus }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <h3 className="font-display text-sm font-semibold text-slate-900 mb-3">{stimulus.title}</h3>
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
        {stimulus.terms.map((term, i) => {
          const isTarget = i === stimulus.terms.length - 1;
          const isUnknown = term === '?';
          return (
            <div
              key={i}
              className={`rounded-lg border px-2 py-2.5 text-center ${
                isTarget
                  ? 'bg-red-50 border-red-300 text-red-700'
                  : isUnknown
                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className="text-[11px] text-slate-500 mb-0.5">
                {stimulus.unitLabel} {i + 1}
              </div>
              <div className="font-mono-tabular text-base sm:text-lg font-bold">{term}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StimulusVisual({ stimulus, evalScratchpad, onToggleEval }: StimulusVisualProps) {
  switch (stimulus.type) {
    case 'eval-table':
      return (
        <EvalTableView
          stimulus={stimulus}
          evalScratchpad={evalScratchpad}
          onToggleEval={onToggleEval}
        />
      );
    case 'statement-list':
      return <StatementListView stimulus={stimulus} />;
    case 'cipher':
      return <CipherView stimulus={stimulus} />;
    case 'bar-chart':
      return <BarChartView stimulus={stimulus} />;
    case 'scatter-plot':
      return <ScatterPlotView stimulus={stimulus} />;
    case 'data-table':
      return <DataTableView stimulus={stimulus} />;
    case 'line-chart':
      return <LineChartView stimulus={stimulus} />;
    case 'math-expression':
      return <MathExpressionView stimulus={stimulus} />;
    case 'sequence':
      return <SequenceView stimulus={stimulus} />;
  }
}
