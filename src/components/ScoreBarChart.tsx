import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { calculateTotalScore, getPriorityDefinition } from '../data/gradingData';
import { GradingIndicator } from '../types';

interface ScoreBarChartProps {
  indicators: GradingIndicator[];
  title?: string;
  height?: number;
}

interface ChartDatum {
  kode: string;
  indikator: string;
  total: number;
  priorityLabel: string;
  barColor: string;
  bgClass: string;
  textClass: string;
}

export const ScoreBarChart: React.FC<ScoreBarChartProps> = ({
  indicators,
  title = 'Total Skor Grading per Indikator CS',
  height = 290,
}) => {
  const data: ChartDatum[] = indicators.map((ind) => {
    const total = calculateTotalScore(ind.scores);
    const p = getPriorityDefinition(total);
    return {
      kode: ind.kode,
      indikator: ind.indikator,
      total,
      priorityLabel: p.label,
      barColor: p.barColor,
      bgClass: p.bgClass,
      textClass: p.textClass,
    };
  });

  return (
    <div className="print-avoid-break rounded-md border border-[#DDE3EA] bg-white p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[15px] font-bold text-[#112A46]">{title}</h3>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#475569]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#C0392B]" />
            P1 (34–40)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#D9822B]" />
            P2 (28–33)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#1F7A4C]" />
            P3 (20–27)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#64748B]" />
            P4 (&lt; 20)
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex h-[240px] items-center justify-center text-sm text-[#64748B]">
          Belum ada data untuk ditampilkan pada grafik.
        </div>
      ) : (
        <div style={{ width: '100%', height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 12, right: 16, left: -12, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" vertical={false} />
              <XAxis
                dataKey="kode"
                tick={{ fontSize: 11, fill: '#334155', fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 40]}
                ticks={[0, 5, 10, 15, 20, 25, 30, 35, 40]}
                tick={{ fontSize: 11, fill: '#334155', fontFamily: 'JetBrains Mono, monospace' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
                label={{
                  value: 'Skor (Maks 40)',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 20,
                  style: { fontSize: 11, fill: '#475569', fontWeight: 600 },
                }}
              />
              <ReferenceLine
                y={34}
                stroke="#8B1E24"
                strokeDasharray="4 4"
                strokeOpacity={0.55}
              />
              <ReferenceLine
                y={28}
                stroke="#7A4F01"
                strokeDasharray="4 4"
                strokeOpacity={0.45}
              />
              <Tooltip
                cursor={{ fill: '#F1F5F9' }}
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const item = payload[0].payload as ChartDatum;
                  return (
                    <div className="max-w-[260px] rounded-md border border-[#CBD5E1] bg-white p-3 text-xs shadow-lg">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono font-bold text-[#112A46]">
                          {item.kode}
                        </span>
                        <span className={`font-mono text-sm font-bold tabular-nums ${item.textClass}`}>
                          {item.total} / 40
                        </span>
                      </div>
                      <p className="mt-1.5 leading-snug text-[#334155]">
                        {item.indikator}
                      </p>
                      <div className="mt-2 border-t border-[#E5EAF0] pt-1.5 text-[11px] font-semibold text-[#475569]">
                        {item.priorityLabel}
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="total" radius={[3, 3, 0, 0]} maxBarSize={44}>
                {data.map((entry) => (
                  <Cell key={entry.kode} fill={entry.barColor} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
