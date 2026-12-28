import React, { useMemo } from 'react';
import { Printer, RotateCcw } from 'lucide-react';
import {
  COMPANY_LOGO_SRC,
  calculateTotalScore,
  createDefaultImpProfile,
  getPriorityDefinition,
} from '../data/gradingData';
import { AppHeaderSettings, GradingIndicator, ImpProfileData } from '../types';

interface ImpProfileViewProps {
  indicators: GradingIndicator[];
  selectedIndicatorId: string | null;
  onSelectIndicator: (id: string) => void;
  impProfiles: Record<string, ImpProfileData>;
  onUpdateImpProfile: (indicatorId: string, profile: ImpProfileData) => void;
  settings: AppHeaderSettings;
}

const IMP_FIELDS: { key: keyof ImpProfileData; label: string; rows?: number }[] = [
  { key: 'dasarPemikiran', label: 'Dasar Pemikiran', rows: 2 },
  { key: 'dimensiMutu', label: 'Dimensi Mutu', rows: 1 },
  { key: 'tujuan', label: 'Tujuan', rows: 2 },
  { key: 'definisiOperasional', label: 'Definisi Operasional', rows: 2 },
  { key: 'numerator', label: 'Numerator (Pembilang)', rows: 2 },
  { key: 'denominator', label: 'Denominator (Penyebut)', rows: 2 },
  { key: 'kriteriaInklusi', label: 'Kriteria Inklusi', rows: 2 },
  { key: 'kriteriaEksklusi', label: 'Kriteria Eksklusi', rows: 2 },
  { key: 'frekuensiPengumpulan', label: 'Frekuensi Pengumpulan Data', rows: 1 },
  { key: 'periodeAnalisis', label: 'Periode Analisis & Pelaporan', rows: 1 },
  { key: 'metodePengumpulan', label: 'Metode Pengumpulan Data', rows: 1 },
  { key: 'sumberData', label: 'Sumber Data', rows: 2 },
  { key: 'instrumen', label: 'Instrumen / Formulir Audit', rows: 1 },
  { key: 'rencanaTindakLanjut', label: 'Rencana Tindak Lanjut (PDSA)', rows: 2 },
];

export const ImpProfileView: React.FC<ImpProfileViewProps> = ({
  indicators,
  selectedIndicatorId,
  onSelectIndicator,
  impProfiles,
  onUpdateImpProfile,
  settings,
}) => {
  const sortedIndicators = useMemo(
    () =>
      [...indicators].sort(
        (a, b) => calculateTotalScore(b.scores) - calculateTotalScore(a.scores)
      ),
    [indicators]
  );

  const activeIndicator = useMemo(() => {
    if (sortedIndicators.length === 0) return null;
    return (
      sortedIndicators.find((i) => i.id === selectedIndicatorId) ||
      sortedIndicators[0]
    );
  }, [sortedIndicators, selectedIndicatorId]);

  if (!activeIndicator) {
    return (
      <div className="rounded-md border border-[#DDE3EA] bg-white p-10 text-center text-sm text-[#475569]">
        Belum ada indikator untuk dibuatkan Profil IMP. Tambahkan indikator terlebih dahulu di halaman Matriks.
      </div>
    );
  }

  const total = calculateTotalScore(activeIndicator.scores);
  const priority = getPriorityDefinition(total);
  const currentProfile =
    impProfiles[activeIndicator.id] || createDefaultImpProfile(activeIndicator);

  const handleFieldChange = (key: keyof ImpProfileData, value: string) => {
    onUpdateImpProfile(activeIndicator.id, {
      ...currentProfile,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleResetTemplate = () => {
    onUpdateImpProfile(activeIndicator.id, createDefaultImpProfile(activeIndicator));
  };

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-col justify-between gap-3 border-b border-[#DDE3EA] pb-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#112A46] sm:text-2xl">
            Profil Indikator Mutu Prioritas (IMP)
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Formulir siap cetak untuk mendokumentasikan indikator prioritas hasil Matriks Grading ({settings.year}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeIndicator.id}
            onChange={(e) => onSelectIndicator(e.target.value)}
            aria-label="Pilih indikator untuk Profil IMP"
            className="h-9 max-w-[300px] rounded-md border border-[#DDE3EA] bg-white px-3 text-xs font-medium text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
          >
            {sortedIndicators.map((ind) => {
              const s = calculateTotalScore(ind.scores);
              const p = getPriorityDefinition(s);
              return (
                <option key={ind.id} value={ind.id}>
                  {ind.kode} ({s}/40 · {p.key}) — {ind.indikator}
                </option>
              );
            })}
          </select>

          <button
            type="button"
            onClick={handleResetTemplate}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DDE3EA] bg-white px-3 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F4F6F9] hover:text-[#112A46]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Isi Ulang Template
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#112A46] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#193B61]"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak / PDF
          </button>
        </div>
      </div>

      {/* Printable Official IMP Profile Sheet */}
      <div className="print-table-wrap overflow-hidden rounded-md border border-[#DDE3EA] bg-white">
        <div className="border-b-2 border-[#112A46] bg-[#112A46] px-6 py-4 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={COMPANY_LOGO_SRC}
                alt={`Logo ${settings.companyName}`}
                className="h-12 w-12 shrink-0 rounded-md bg-white p-1 object-contain"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="text-xs font-medium text-white/80">
                  {settings.companyName} · {settings.hospitalName} · {settings.unitName} · Tahun {settings.year}
                </p>
                <h2 className="mt-0.5 text-lg font-bold leading-snug">
                  PROFIL INDIKATOR MUTU: {activeIndicator.indikator}
                </h2>
              </div>
            </div>
            <div className="text-right font-mono text-xs tabular-nums">
              <div className="font-bold">{activeIndicator.kode}</div>
              <div className="mt-0.5 text-white/85">Skor Grading: {total} / 40</div>
            </div>
          </div>
        </div>

        <table className="w-full border-collapse text-left text-[13px]">
          <tbody>
            <tr className="border-b border-[#DDE3EA] bg-[#F8FAFC]">
              <th className="w-[240px] border-r border-[#DDE3EA] px-5 py-3 text-xs font-bold text-[#112A46]">
                Kategori Prioritas
              </th>
              <td className={`px-5 py-3 font-semibold ${priority.bgClass} ${priority.textClass}`}>
                {priority.label} ({priority.rangeLabel}) — {priority.action}
              </td>
            </tr>
            <tr className="border-b border-[#DDE3EA]">
              <th className="border-r border-[#DDE3EA] bg-[#F8FAFC] px-5 py-3 text-xs font-bold text-[#112A46]">
                Target / SLA Acuan
              </th>
              <td className="px-5 py-3 font-medium text-[#0F172A]">
                {activeIndicator.targetSla || '—'}
              </td>
            </tr>
            <tr className="border-b border-[#DDE3EA]">
              <th className="border-r border-[#DDE3EA] bg-[#F8FAFC] px-5 py-3 text-xs font-bold text-[#112A46]">
                Penanggung Jawab Data
              </th>
              <td className="px-5 py-3 font-medium text-[#0F172A]">
                {activeIndicator.penanggungJawab || '—'}
              </td>
            </tr>

            {IMP_FIELDS.map((field) => {
              const value = String(currentProfile[field.key] || '');
              return (
                <tr key={field.key} className="border-b border-[#DDE3EA] last:border-b-0">
                  <th className="border-r border-[#DDE3EA] bg-[#F8FAFC] px-5 py-3 align-top text-xs font-bold text-[#112A46]">
                    {field.label}
                  </th>
                  <td className="px-5 py-2.5">
                    <textarea
                      rows={field.rows || 2}
                      value={value}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      className="no-print w-full resize-y rounded border border-transparent bg-transparent px-1 py-1 text-[13px] leading-relaxed text-[#0F172A] transition-colors hover:border-[#DDE3EA] focus:border-[#0F6E6E] focus:bg-white focus:outline-none"
                    />
                    <div className="print-only hidden whitespace-pre-wrap text-[12px] leading-relaxed text-[#0F172A]">
                      {value || '—'}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Signature footer visible on print and bottom */}
        <div className="grid grid-cols-3 gap-6 border-t border-[#DDE3EA] bg-[#F8FAFC] px-6 py-5 text-center text-xs text-[#334155]">
          <div>
            <p className="font-semibold text-[#112A46]">Koordinator CS ({settings.companyName})</p>
            <div className="mt-10 border-b border-dashed border-[#94A3B8] mx-auto w-3/4" />
            <p className="mt-1 text-[11px] text-[#64748B]">Tanda tangan & nama</p>
          </div>
          <div>
            <p className="font-semibold text-[#112A46]">IPCN (PPI) / Kesling</p>
            <div className="mt-10 border-b border-dashed border-[#94A3B8] mx-auto w-3/4" />
            <p className="mt-1 text-[11px] text-[#64748B]">Tanda tangan & nama</p>
          </div>
          <div>
            <p className="font-semibold text-[#112A46]">Ketua Komite Mutu RS</p>
            <div className="mt-10 border-b border-dashed border-[#94A3B8] mx-auto w-3/4" />
            <p className="mt-1 text-[11px] text-[#64748B]">Mengetahui / Direksi</p>
          </div>
        </div>
      </div>
    </div>
  );
};
