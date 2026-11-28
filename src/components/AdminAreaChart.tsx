"use client";

import { useId } from "react";

interface SeriesInput {
  name: string;
  color: string;
  data: number[];
}

interface AdminAreaChartProps {
  title: string;
  yearLabel: string;
  yMax: number;
  yTicks: number[];
  months: string[];
  series: SeriesInput[];
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function AdminAreaChart({
  title,
  yearLabel,
  yMax,
  yTicks,
  months,
  series,
}: AdminAreaChartProps) {
  const uid = useId().replace(/:/g, "");
  const width = 560;
  const height = 220;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (idx: number) =>
    padLeft + (idx / Math.max(1, months.length - 1)) * plotW;
  const getY = (val: number) =>
    padTop + plotH - (Math.min(yMax, Math.max(0, val)) / yMax) * plotH;

  return (
    <div className="rounded-xl bg-white p-5 shadow-[0_1px_3px_#e2e4e8]">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#27303F]">{title}</h3>
        <h3 className="text-sm font-bold text-[#27303F]">{yearLabel}</h3>
      </div>

      <div className="mt-3 w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full min-w-[440px]">
          <defs>
            {series.map((s, sIdx) => (
              <linearGradient
                key={s.name}
                id={`grad-${uid}-${sIdx}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={s.color} stopOpacity="0.35" />
                <stop offset="100%" stopColor={s.color} stopOpacity="0.04" />
              </linearGradient>
            ))}
          </defs>

          {/* Horizontal Gridlines & Y-Axis Ticks */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94A3B8"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* X-Axis Month Labels */}
          {months.map((m, idx) => (
            <text
              key={m}
              x={getX(idx)}
              y={height - 6}
              textAnchor="middle"
              fontSize="10"
              fill="#64748B"
            >
              {m}
            </text>
          ))}

          {/* Smooth Area + Line + Data Label Pills */}
          {series.map((s, sIdx) => {
            const pts = s.data.map((val, idx) => ({
              x: getX(idx),
              y: getY(val),
              val,
            }));
            const linePath = buildSmoothPath(pts);
            const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${
              padTop + plotH
            } L ${pts[0].x} ${padTop + plotH} Z`;

            return (
              <g key={s.name}>
                <path d={areaPath} fill={`url(#grad-${uid}-${sIdx})`} />
                <path
                  d={linePath}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {pts.map((pt, idx) => (
                  <g key={`${s.name}-${idx}`}>
                    <rect
                      x={pt.x - 10}
                      y={pt.y - 9}
                      width="20"
                      height="14"
                      rx="4"
                      fill={s.color}
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 1}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="700"
                      fill="#FFFFFF"
                    >
                      {pt.val}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Centered Bottom Legend (matching ApexCharts position: 'bottom') */}
      <div className="mt-2 flex items-center justify-center gap-5 text-xs text-[#27303F]">
        {series.map((s) => (
          <span key={s.name} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}
