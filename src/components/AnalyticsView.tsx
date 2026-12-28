import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FileText } from 'lucide-react';
import {
  CRITERIA_LIST,
  PRIORITY_LIST,
  calculateTotalScore,
  formatIndonesianDecimal,
  getPriorityDefinition,
} from '../data/gradingData';
import { GradingIndicator, PriorityKey } from '../types';
import { ScoreBarChart } from './ScoreBarChart';

interface AnalyticsViewProps {
  indicators: GradingIndicator[];
  onOpenImp: (indicator: GradingIndicator) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  indicators,
  onOpenImp,
}) => {
  const [sortMode, setSortMode] = useState<'kode' | 'skor'>('skor');

  const chartIndicators = useMemo(() => {
    const copy = [...indicators];
    if (sortMode === 'skor') {
      copy.sort((a, b) => calculateTotalScore(b.scores) - calculateTotalScore(a.scores));
    } else {
      copy.sort((a, b) => a.kode.localeCompare(b.kode, 'id', { numeric: true }));
    }
    return copy;
  }, [indicators, sortMode]);

  const criteriaAvgData = useMemo(() => {
    const len = indicators.length || 1;
    return CRITERIA_LIST.map((c) => {
      const avg = indicators.reduce((acc, item) => acc + item.scores[c.key], 0) / len;
      return {
        name: c.shortLabel,
        fullLabel: c.label,
        avg: Number(avg.toFixed(2)),
      };
    });
  }, [indicators]);

  const priorityCounts = useMemo(() => {
    const counts: Record<PriorityKey, number> = { P1: 0, P2: 0, P3: 0, P4: 0 };
    for (const ind of indicators) {
      counts[getPriorityDefinition(calculateTotalScore(ind.scores)).key] += 1;
    }
    return counts;
  }, [indicators]);

  const p1Indicators = useMemo(
    () =>
      indicators
        .filter((ind) => calculateTotalScore(ind.scores) >= 34)
        .sort((a, b) => calculateTotalScore(b.scores) - calculateTotalScore(a.scores)),
    [indicators]
  );

  const avgTotal = useMemo(() => {
    if (indicators.length === 0) return 0;
    return (
      indicators.reduce((acc, ind) => acc + calculateTotalScore(ind.scores), 0) /
      indicators.length
    );
  }, [indicators]);

  const highest = useMemo(() => {
    if (indicators.length === 0) return null;
    return [...indicators].sort(
      (a, b) => calculateTotalScore(b.scores) - calculateTotalScore(a.scores)
    )[0];
  }, [indicators]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-[#DDE3EA] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#112A46] sm:text-2xl">
            Grafik & Analisis Prioritas Mutu
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Ringkasan visual skor per indikator, rata-rata 8 kriteria, dan daftar rekomendasi IMP/KPI utama.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-md border border-[#DDE3EA] bg-[#EDF1F5] p-1">
          <button
            type="button"
            onClick={() => setSortMode('skor')}
            className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
              sortMode === 'skor'
                ? 'bg-white text-[#112A46] shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Urut Skor Tertinggi
          </button>
          <button
            type="button"
            onClick={() => setSortMode('kode')}
            className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
              sortMode === 'kode'
                ? 'bg-white text-[#112A46] shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Urut Kode CS
          </button>
        </div>
      </div>

      {/* Key metrics strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-md border border-[#DDE3EA] bg-white p-4">
          <p className="text-xs font-medium text-[#64748B]">Rata-Rata Total Skor</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#112A46] tabular-nums">
            {formatIndonesianDecimal(avgTotal, 1)}
            <span className="ml-1 text-xs font-normal text-[#64748B]">/ 40</span>
          </p>
        </div>
        <div className="rounded-md border border-[#DDE3EA] bg-white p-4">
          <p className="text-xs font-medium text-[#64748B]">Indikator Prioritas P1</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#8B1E24] tabular-nums">
            {priorityCounts.P1}
            <span className="ml-1.5 text-xs font-normal text-[#64748B]">
              ({indicators.length ? Math.round((priorityCounts.P1 / indicators.length) * 100) : 0}%)
            </span>
          </p>
        </div>
        <div className="rounded-md border border-[#DDE3EA] bg-white p-4">
          <p className="text-xs font-medium text-[#64748B]">Skor Tertinggi</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#112A46] tabular-nums">
            {highest ? calculateTotalScore(highest.scores) : 0}
            <span className="ml-1.5 text-xs font-semibold text-[#475569]">
              {highest ? highest.kode : '—'}
            </span>
          </p>
        </div>
        <div className="rounded-md border border-[#DDE3EA] bg-white p-4">
          <p className="text-xs font-medium text-[#64748B]">Total Indikator Aktif</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#112A46] tabular-nums">
            {indicators.length}
            <span className="ml-1.5 text-xs font-normal text-[#64748B]">area</span>
          </p>
        </div>
      </div>

      {/* Main Bar Chart */}
      <ScoreBarChart
        indicators={chartIndicators}
        title={
          sortMode === 'skor'
            ? 'Peringkat Total Skor Grading per Indikator CS'
            : 'Total Skor Grading per Indikator CS (Urut Kode)'
        }
        height={320}
      />

      {/* Two-column analytics grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-md border border-[#DDE3EA] bg-white p-5 lg:col-span-7">
          <h3 className="mb-4 text-[15px] font-bold text-[#112A46]">
            Rata-Rata Skor per Kriteria (Skala 1–5)
          </h3>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={criteriaAvgData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 5]}
                  ticks={[0, 1, 2, 3, 4, 5]}
                  tick={{ fontSize: 11, fill: '#334155', fontFamily: 'JetBrains Mono, monospace' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={132}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  formatter={(value) => [
                    `${formatIndonesianDecimal(Number(value), 2)} / 5`,
                    'Rata-rata',
                  ]}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.fullLabel || ''
                  }
                />
                <Bar dataKey="avg" fill="#112A46" radius={[0, 3, 3, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-md border border-[#DDE3EA] bg-white p-5 lg:col-span-5">
          <h3 className="mb-4 text-[15px] font-bold text-[#112A46]">
            Distribusi Kategori Prioritas
          </h3>
          <div className="space-y-4">
            {PRIORITY_LIST.map((p) => {
              const count = priorityCounts[p.key];
              const pct = indicators.length ? (count / indicators.length) * 100 : 0;
              return (
                <div key={p.key} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#112A46]">
                      {p.label}{' '}
                      <span className="font-mono font-normal text-[#64748B]">
                        ({p.rangeLabel})
                      </span>
                    </span>
                    <span className="font-mono font-bold text-[#112A46] tabular-nums">
                      {count} ({Math.round(pct)}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-sm bg-[#EDF1F5]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: p.barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Priority 1 IMP Recommendation List */}
      <div className="rounded-md border border-[#DDE3EA] bg-white">
        <div className="border-b border-[#DDE3EA] bg-[#F8FAFC] px-5 py-3.5">
          <h3 className="text-[14px] font-bold text-[#112A46]">
            Daftar Prioritas Utama (P1: 34–40) untuk Profil IMP / KPI Utama
          </h3>
          <p className="mt-0.5 text-xs text-[#475569]">
            Sesuai petunjuk manajemen mutu, indikator P1 wajib dibuatkan Profil IMP, formulir checklist harian, dan evaluasi bulanan.
          </p>
        </div>

        {p1Indicators.length === 0 ? (
          <div className="px-5 py-8 text-center text-sm text-[#64748B]">
            Belum ada indikator dengan skor 34–40 (Prioritas Utama P1).
          </div>
        ) : (
          <div className="divide-y divide-[#E5EAF0]">
            {p1Indicators.map((ind) => {
              const total = calculateTotalScore(ind.scores);
              return (
                <div
                  key={ind.id}
                  className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                      <span className="font-mono font-bold text-[#112A46]">
                        {ind.kode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-bold text-[#8B1E24] tabular-nums">
                        Skor {total}/40
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>SLA: {ind.targetSla || '—'}</span>
                      <span aria-hidden="true">·</span>
                      <span>PJ: {ind.penanggungJawab || '—'}</span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[#0F172A]">
                      {ind.indikator}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenImp(ind)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#DDE3EA] bg-white px-3.5 py-2 text-xs font-semibold text-[#112A46] transition-colors hover:bg-[#F4F6F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#0F6E6E]" />
                    Buka Profil IMP
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
