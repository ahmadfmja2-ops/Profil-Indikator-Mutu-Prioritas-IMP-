import React from 'react';
import { Printer } from 'lucide-react';
import {
  COMPANY_LOGO_SRC,
  CRITERIA_LIST,
  GUIDE_STEPS,
  MANUAL_INPUT_STEPS,
  PRIORITY_LIST,
  calculateTotalScore,
  getPriorityDefinition,
} from '../data/gradingData';
import { AppHeaderSettings, GradingIndicator, PriorityKey } from '../types';

interface RubricGuideViewProps {
  indicators: GradingIndicator[];
  settings: AppHeaderSettings;
}

export const RubricGuideView: React.FC<RubricGuideViewProps> = ({
  indicators,
  settings,
}) => {
  const counts: Record<PriorityKey, number> = { P1: 0, P2: 0, P3: 0, P4: 0 };
  for (const ind of indicators) {
    const p = getPriorityDefinition(calculateTotalScore(ind.scores));
    counts[p.key] += 1;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-[#DDE3EA] pb-4 sm:flex-row sm:items-end">
        <div className="flex items-start gap-4">
          <img
            src={COMPANY_LOGO_SRC}
            alt={`Logo ${settings.companyName}`}
            className="h-14 w-14 shrink-0 rounded-md border border-[#DDE3EA] bg-white p-1 object-contain"
            referrerPolicy="no-referrer"
          />
          <div>
            <p className="text-xs font-semibold text-[#475569]">
              {settings.companyName} · {settings.hospitalName}
            </p>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-[#112A46] sm:text-2xl">
              Petunjuk Skala Penilaian — Matriks Grading Cleaning Service RS ({settings.year})
            </h1>
            <p className="mt-1 text-sm italic text-[#475569]">
              Panduan resmi pengisian skala 1–5 (8 kriteria, skor maks 40), klasifikasi prioritas, & cara input manual
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-[#DDE3EA] bg-white px-4 py-2 text-xs font-semibold text-[#112A46] transition-colors hover:bg-[#F4F6F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
        >
          <Printer className="h-3.5 w-3.5" />
          Cetak Panduan
        </button>
      </div>

      {/* Section 1: Rubric Table */}
      <section className="space-y-2.5">
        <h2 className="text-[14px] font-bold text-[#112A46]">
          1. Rubrik Penilaian Kriteria (Skala 1–5)
        </h2>
        <div className="print-table-wrap overflow-x-auto rounded-md border border-[#DDE3EA] bg-white matrix-scroll">
          <table className="w-full min-w-[920px] border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="bg-[#112A46] text-white">
                <th className="w-[230px] border-r border-[#244264] px-3.5 py-3 font-semibold">
                  Kriteria Penilaian
                </th>
                <th className="w-[155px] border-r border-[#244264] px-3 py-3 text-center font-semibold">
                  Skor 1 (Sangat Rendah)
                </th>
                <th className="w-[155px] border-r border-[#244264] px-3 py-3 text-center font-semibold">
                  Skor 2 (Rendah)
                </th>
                <th className="w-[155px] border-r border-[#244264] px-3 py-3 text-center font-semibold">
                  Skor 3 (Sedang)
                </th>
                <th className="w-[175px] border-r border-[#244264] px-3 py-3 text-center font-semibold">
                  Skor 4 (Tinggi)
                </th>
                <th className="w-[205px] px-3 py-3 text-center font-semibold">
                  Skor 5 (Sangat Tinggi)
                </th>
              </tr>
            </thead>
            <tbody>
              {CRITERIA_LIST.map((crit, idx) => (
                <tr
                  key={crit.key}
                  className={`border-b border-[#E5EAF0] last:border-b-0 ${
                    idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'
                  }`}
                >
                  <td className="border-r border-[#E5EAF0] px-3.5 py-3 font-semibold text-[#112A46]">
                    {crit.label}
                  </td>
                  <td className="border-r border-[#E5EAF0] px-3 py-3 text-[#334155]">
                    {crit.rubric[1]}
                  </td>
                  <td className="border-r border-[#E5EAF0] px-3 py-3 text-[#334155]">
                    {crit.rubric[2]}
                  </td>
                  <td className="border-r border-[#E5EAF0] px-3 py-3 text-[#334155]">
                    {crit.rubric[3]}
                  </td>
                  <td className="border-r border-[#E5EAF0] px-3 py-3 text-[#334155]">
                    {crit.rubric[4]}
                  </td>
                  <td className="px-3 py-3 font-medium text-[#0F172A]">
                    {crit.rubric[5]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Priority Categories */}
      <section className="print-avoid-break space-y-2.5">
        <h2 className="text-[14px] font-bold text-[#112A46]">
          2. Kategori Prioritas, Jumlah Indikator (Live) & Tindak Lanjut
        </h2>
        <div className="print-table-wrap overflow-x-auto rounded-md border border-[#DDE3EA] bg-white">
          <table className="w-full min-w-[720px] border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="bg-[#0F4C5C] text-white">
                <th className="w-[120px] border-r border-[#1F6070] px-3.5 py-2.5 text-center font-semibold">
                  Rentang Skor
                </th>
                <th className="w-[190px] border-r border-[#1F6070] px-3.5 py-2.5 text-center font-semibold">
                  Kategori Prioritas
                </th>
                <th className="w-[140px] border-r border-[#1F6070] px-3.5 py-2.5 text-center font-semibold">
                  Jumlah Indikator
                </th>
                <th className="px-4 py-2.5 font-semibold">
                  Tindak Lanjut Manajemen Mutu
                </th>
              </tr>
            </thead>
            <tbody>
              {PRIORITY_LIST.map((p) => (
                <tr key={p.key} className="border-b border-[#E5EAF0]">
                  <td className="border-r border-[#E5EAF0] px-3.5 py-3 text-center font-mono font-semibold text-[#112A46] tabular-nums">
                    {p.rangeLabel}
                  </td>
                  <td
                    className={`border-r border-[#E5EAF0] px-3.5 py-3 text-center font-semibold ${p.bgClass} ${p.textClass}`}
                  >
                    {p.label}
                  </td>
                  <td className="border-r border-[#E5EAF0] px-3.5 py-3 text-center font-mono text-sm font-bold text-[#112A46] tabular-nums">
                    {counts[p.key]}
                  </td>
                  <td className="px-4 py-3 text-[#334155]">{p.action}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#E3F5E9]/70 font-semibold text-[#112A46]">
                <td className="border-r border-[#CBD5E1] px-3.5 py-2.5 text-xs font-bold">
                  TOTAL
                </td>
                <td className="border-r border-[#CBD5E1] px-3.5 py-2.5">
                  Total Indikator Dinilai
                </td>
                <td className="border-r border-[#CBD5E1] px-3.5 py-2.5 text-center font-mono text-sm font-bold tabular-nums">
                  {indicators.length}
                </td>
                <td className="px-4 py-2.5 text-xs font-normal italic text-[#334155]">
                  Sinkron otomatis dengan tabel Matriks Grading CS
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Section 3: How to fill + Manual input */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="print-avoid-break rounded-md border border-[#DDE3EA] bg-white p-5">
          <h2 className="text-[14px] font-bold text-[#112A46]">
            3. Tata Cara Pengisian & Konsensus Penilaian
          </h2>
          <ol className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-[#334155]">
            {GUIDE_STEPS.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="pt-0.5 font-mono text-xs font-bold text-[#112A46] tabular-nums">
                  {i + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="print-avoid-break rounded-md border border-[#DDE3EA] bg-white p-5">
          <h2 className="text-[14px] font-bold text-[#112A46]">
            4. Cara Input Manual di Aplikasi
          </h2>
          <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-[#334155]">
            {MANUAL_INPUT_STEPS.map((item) => (
              <div key={item.title} className="border-b border-[#EDF1F5] pb-2.5 last:border-b-0 last:pb-0">
                <p className="font-semibold text-[#112A46]">{item.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
