import React, { useEffect, useRef, useState } from 'react';
import type { MockExam } from '../types';
import { calcExamNets, getSortedExams } from '../utils/scoring';

interface NetTrendChartProps {
  exams: MockExam[];
  targetTotalNet?: number;
}

type SeriesKey = 'toplam' | 'turkce' | 'matematik' | 'sosyal' | 'fen';

const SERIES_META: Record<
  SeriesKey,
  { label: string; color: string; max: number }
> = {
  toplam: { label: 'Toplam Net', color: '#0f2744', max: 120 },
  turkce: { label: 'Türkçe (40)', color: '#2563eb', max: 40 },
  matematik: { label: 'Matematik (40)', color: '#d97706', max: 40 },
  sosyal: { label: 'Sosyal (20)', color: '#059669', max: 20 },
  fen: { label: 'Fen (20)', color: '#7c3aed', max: 20 },
};

export const NetTrendChart: React.FC<NetTrendChartProps> = ({
  exams,
  targetTotalNet,
}) => {
  const [selectedSeries, setSelectedSeries] = useState<SeriesKey>('toplam');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const svgWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = svgWrapRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const sorted = getSortedExams(exams);
  const meta = SERIES_META[selectedSeries];

  if (sorted.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 text-sm text-slate-500">
        Grafiği görüntülemek için en az bir MSÜ denemesi ekleyin.
      </div>
    );
  }

  const points = sorted.map((exam) => {
    const nets = calcExamNets(exam.scores);
    return {
      id: exam.id,
      title: exam.title,
      date: exam.date,
      value: nets[selectedSeries],
      nets,
    };
  });

  const W = 680;
  const H = 230;
  const padL = 44;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const yMax = meta.max;
  const yMin = 0;

  const getX = (i: number) => {
    if (points.length === 1) return padL + innerW / 2;
    return padL + (i / (points.length - 1)) * innerW;
  };

  const getY = (val: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, val));
    return padT + innerH - ((clamped - yMin) / (yMax - yMin)) * innerH;
  };

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.value).toFixed(1)}`)
    .join(' ');

  const areaD = `${pathD} L ${getX(points.length - 1).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((r) =>
    Math.round(yMin + r * (yMax - yMin))
  );

  const showTargetLine =
    selectedSeries === 'toplam' &&
    typeof targetTotalNet === 'number' &&
    targetTotalNet > 0 &&
    targetTotalNet <= 120;

  const activePoint =
    hoverIdx !== null && points[hoverIdx]
      ? points[hoverIdx]
      : points[points.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(SERIES_META) as SeriesKey[]).map((key) => {
            const active = selectedSeries === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedSeries(key)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {SERIES_META[key].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs border border-slate-200">
          <span className="font-medium text-slate-500">{activePoint.title}:</span>
          <span
            className="font-mono font-bold text-slate-900"
            style={{ color: meta.color }}
          >
            {activePoint.value.toFixed(2)} net
          </span>
        </div>
      </div>

      <div ref={svgWrapRef} className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="MSÜ Deneme Net Gelişim Grafiği"
        >
          <defs>
            <linearGradient id="netAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={meta.color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={meta.color} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {gridTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {showTargetLine && (
            <g>
              <line
                x1={padL}
                y1={getY(targetTotalNet!)}
                x2={W - padR}
                y2={getY(targetTotalNet!)}
                stroke="#d97706"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text
                x={W - padR}
                y={getY(targetTotalNet!) - 5}
                textAnchor="end"
                className="fill-amber-700 text-[10px] font-semibold"
              >
                Hedef Okul Önerisi ({targetTotalNet} net)
              </text>
            </g>
          )}

          {points.length > 1 && inView && (
            <path
              key={`area-${selectedSeries}-${points.length}`}
              d={areaD}
              fill="url(#netAreaGrad)"
              className="animate-area-fade"
            />
          )}

          {points.length > 1 && inView && (
            <path
              key={`line-${selectedSeries}-${points.length}`}
              d={pathD}
              pathLength={100}
              fill="none"
              stroke={meta.color}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-draw-line"
            />
          )}

          {inView &&
            points.map((p, i) => {
              const cx = getX(i);
              const cy = getY(p.value);
              const isHovered = hoverIdx === i;
              const shortDate = p.date.slice(5).split('-').reverse().join('.');
              const delayMs = Math.min(i * 90, 900);
              return (
                <g
                  key={`${selectedSeries}-${p.id}`}
                  className="animate-point-pop cursor-pointer"
                  style={{ animationDelay: `${delayMs}ms` }}
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                >
                  <circle cx={cx} cy={cy} r={16} fill="transparent" />
                  {isHovered && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={10}
                      fill={meta.color}
                      fillOpacity={0.14}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 6 : 4.5}
                    fill="#ffffff"
                    stroke={meta.color}
                    strokeWidth={isHovered ? 3 : 2.5}
                  />
                <text
                  x={cx}
                  y={cy - 10}
                  textAnchor="middle"
                  className="fill-slate-800 text-[10.5px] font-bold"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {p.value.toFixed(1)}
                </text>
                <text
                  x={cx}
                  y={H - 12}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px]"
                >
                  {shortDate}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
