import React from 'react';
import { PRIORITY_LIST, calculateTotalScore, getPriorityDefinition } from '../data/gradingData';
import { GradingIndicator, PriorityKey } from '../types';

interface PrioritySummaryPanelProps {
  indicators: GradingIndicator[];
  activeFilter: PriorityKey | 'ALL';
  onFilterSelect: (filter: PriorityKey | 'ALL') => void;
}

export const PrioritySummaryPanel: React.FC<PrioritySummaryPanelProps> = ({
  indicators,
  activeFilter,
  onFilterSelect,
}) => {
  const counts: Record<PriorityKey, number> = { P1: 0, P2: 0, P3: 0, P4: 0 };
  for (const ind of indicators) {
    const p = getPriorityDefinition(calculateTotalScore(ind.scores));
    counts[p.key] += 1;
  }

  return (
    <div className="print-avoid-break rounded-md border border-[#DDE3EA] bg-white overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#DDE3EA] bg-[#F8FAFC] px-4 py-3">
        <h3 className="text-[13px] font-bold tracking-tight text-[#112A46]">
          Acuan Skoring & Ringkasan Prioritas
        </h3>
        {activeFilter !== 'ALL' && (
          <button
            type="button"
            onClick={() => onFilterSelect('ALL')}
            className="no-print text-[11px] font-semibold text-[#0F6E6E] underline hover:text-[#112A46]"
          >
            Tampilkan semua
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[12px]">
          <thead>
            <tr className="bg-[#112A46] text-white">
              <th className="w-[82px] border-r border-[#244264] px-3 py-2 text-[11px] font-semibold whitespace-nowrap">
                Rentang
              </th>
              <th className="w-[152px] border-r border-[#244264] px-3 py-2 text-[11px] font-semibold whitespace-nowrap">
                Kategori Prioritas
              </th>
              <th className="w-[68px] border-r border-[#244264] px-2.5 py-2 text-center text-[11px] font-semibold whitespace-nowrap">
                Jumlah
              </th>
              <th className="px-3 py-2 text-[11px] font-semibold">
                Tindak Lanjut Manajemen Mutu
              </th>
            </tr>
          </thead>
          <tbody>
            {PRIORITY_LIST.map((p) => {
              const isSelected = activeFilter === p.key;
              return (
                <tr
                  key={p.key}
                  onClick={() => onFilterSelect(isSelected ? 'ALL' : p.key)}
                  className={`cursor-pointer border-b border-[#E5EAF0] transition-colors ${
                    isSelected ? 'ring-1 ring-inset ring-[#0F6E6E]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <td className="border-r border-[#E5EAF0] px-3 py-2.5 font-mono text-[12px] font-semibold text-[#112A46] whitespace-nowrap tabular-nums">
                    {p.rangeLabel}
                  </td>
                  <td
                    className={`border-r border-[#E5EAF0] px-3 py-2.5 font-semibold whitespace-nowrap ${p.bgClass} ${p.textClass}`}
                  >
                    {p.label}
                  </td>
                  <td className="border-r border-[#E5EAF0] px-2.5 py-2.5 text-center font-mono text-[13px] font-bold text-[#112A46] tabular-nums">
                    {counts[p.key]}
                  </td>
                  <td className="px-3 py-2.5 text-[11.5px] leading-snug text-[#334155]">
                    {p.action}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-[#EDF1F5] font-semibold text-[#112A46]">
              <td colSpan={2} className="border-r border-[#CBD5E1] px-3 py-2 text-[11.5px]">
                Total Indikator Dinilai
              </td>
              <td className="border-r border-[#CBD5E1] px-2.5 py-2 text-center font-mono text-[13px] font-bold tabular-nums">
                {indicators.length}
              </td>
              <td className="px-3 py-2 text-[11px] font-normal italic text-[#475569]">
                Sinkron otomatis dengan Matriks Grading. Klik baris untuk memfilter.
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
