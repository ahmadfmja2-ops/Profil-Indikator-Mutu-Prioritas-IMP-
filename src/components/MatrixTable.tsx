import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Copy,
  FileText,
  Info,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  CRITERIA_LIST,
  SCORE_LEVEL_LABELS,
  calculateTotalScore,
  formatIndonesianDecimal,
  getPriorityDefinition,
} from '../data/gradingData';
import { CriterionKey, GradingIndicator, ScoreValue, ScoresMap } from '../types';

export type SortField = 'kode' | 'indikator' | 'total' | CriterionKey;
export type SortDirection = 'asc' | 'desc';

interface MatrixTableProps {
  indicators: GradingIndicator[];
  allIndicatorsCount: number;
  suggestedNextCode: string;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
  onScoreChange: (indicatorId: string, criterion: CriterionKey, score: ScoreValue) => void;
  onInlineFieldChange: (
    indicatorId: string,
    field: 'indikator' | 'targetSla' | 'penanggungJawab',
    value: string
  ) => void;
  onQuickAdd: (data: Omit<GradingIndicator, 'id'>) => void;
  onEdit: (indicator: GradingIndicator) => void;
  onDuplicate: (indicator: GradingIndicator) => void;
  onDelete: (indicator: GradingIndicator) => void;
  onOpenImp: (indicator: GradingIndicator) => void;
  onClearFilters: () => void;
}

const SCORE_OPTIONS: ScoreValue[] = [1, 2, 3, 4, 5];

const DEFAULT_DRAFT_SCORES: ScoresMap = {
  risikoInfeksi: 3,
  frekuensiPaparan: 3,
  dampakOperasional: 3,
  ketersediaanBackup: 3,
  kemudahanPengukuran: 3,
  kepatuhanRegulasi: 3,
  tujuanStrategis: 3,
  dampakKepuasan: 3,
};

function getScoreCellTone(score: ScoreValue): string {
  switch (score) {
    case 5:
      return 'bg-[#FBEAEA]/60 text-[#7F1D1D] font-semibold';
    case 4:
      return 'bg-[#FDF4D8]/60 text-[#78350F] font-medium';
    case 3:
      return 'bg-white text-[#1E293B]';
    case 2:
      return 'bg-[#F1F5F9]/70 text-[#334155]';
    case 1:
      return 'bg-[#E2E8F0]/50 text-[#475569]';
  }
}

export const MatrixTable: React.FC<MatrixTableProps> = ({
  indicators,
  allIndicatorsCount,
  suggestedNextCode,
  sortField,
  sortDirection,
  onSort,
  onScoreChange,
  onInlineFieldChange,
  onQuickAdd,
  onEdit,
  onDuplicate,
  onDelete,
  onOpenImp,
  onClearFilters,
}) => {
  const [activeRubricKey, setActiveRubricKey] = useState<CriterionKey | null>(null);
  const [showQuickAddRow, setShowQuickAddRow] = useState(false);

  // Inline quick-add draft row state
  const [draftKode, setDraftKode] = useState(suggestedNextCode);
  const [draftIndikator, setDraftIndikator] = useState('');
  const [draftScores, setDraftScores] = useState<ScoresMap>({ ...DEFAULT_DRAFT_SCORES });
  const [draftTarget, setDraftTarget] = useState('≥ 95%');
  const [draftPj, setDraftPj] = useState('Koordinator CS');
  const [draftError, setDraftError] = useState('');

  useEffect(() => {
    if (!showQuickAddRow) {
      setDraftKode(suggestedNextCode);
    }
  }, [suggestedNextCode, showQuickAddRow]);

  const handleOpenQuickAdd = () => {
    setDraftKode(suggestedNextCode);
    setDraftIndikator('');
    setDraftScores({ ...DEFAULT_DRAFT_SCORES });
    setDraftTarget('≥ 95%');
    setDraftPj('Koordinator CS');
    setDraftError('');
    setShowQuickAddRow(true);
  };

  const handleSaveQuickAdd = () => {
    if (!draftKode.trim() || !draftIndikator.trim()) {
      setDraftError('Kode dan nama indikator wajib diisi.');
      return;
    }
    onQuickAdd({
      kode: draftKode.trim(),
      indikator: draftIndikator.trim(),
      scores: { ...draftScores },
      targetSla: draftTarget.trim(),
      penanggungJawab: draftPj.trim(),
      catatan: '',
    });
    setDraftIndikator('');
    setDraftScores({ ...DEFAULT_DRAFT_SCORES });
    setDraftTarget('≥ 95%');
    setDraftPj('Koordinator CS');
    setDraftError('');
    setShowQuickAddRow(false);
  };

  const handleDraftKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveQuickAdd();
    } else if (e.key === 'Escape') {
      setShowQuickAddRow(false);
      setDraftError('');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 shrink-0 opacity-60" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3 w-3 shrink-0 text-white" />
    ) : (
      <ArrowDown className="h-3 w-3 shrink-0 text-white" />
    );
  };

  const count = indicators.length;
  const criteriaAverages = CRITERIA_LIST.map((c) => {
    if (count === 0) return 0;
    const sum = indicators.reduce((acc, item) => acc + item.scores[c.key], 0);
    return sum / count;
  });

  const totalAverage =
    count === 0
      ? 0
      : indicators.reduce((acc, item) => acc + calculateTotalScore(item.scores), 0) / count;

  const activeCriterion = activeRubricKey
    ? CRITERIA_LIST.find((c) => c.key === activeRubricKey) || null
    : null;

  const draftTotal = calculateTotalScore(draftScores);
  const draftPriority = getPriorityDefinition(draftTotal);

  return (
    <div className="space-y-2">
      {/* Rubric quick reference strip when a criterion info button is clicked */}
      {activeCriterion && (
        <div
          className="no-print flex flex-col gap-3 rounded-md border border-[#0F6E6E]/30 bg-[#F0F9F9] px-4 py-3 text-xs text-[#0F172A] lg:flex-row lg:items-center lg:justify-between"
          role="region"
          aria-label={`Rubrik ${activeCriterion.label}`}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 lg:justify-start">
              <span className="font-semibold text-[#112A46]">
                Rubrik: {activeCriterion.label}
              </span>
              <button
                type="button"
                onClick={() => setActiveRubricKey(null)}
                className="text-xs font-medium text-[#0F6E6E] underline hover:text-[#112A46] lg:hidden"
              >
                Tutup
              </button>
            </div>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-5">
              {SCORE_OPTIONS.map((lvl) => (
                <div
                  key={lvl}
                  className="rounded border border-[#DDE3EA] bg-white px-2.5 py-1.5 leading-snug"
                >
                  <span className="font-mono font-semibold text-[#112A46]">
                    {lvl} ({SCORE_LEVEL_LABELS[lvl]})
                  </span>
                  <p className="mt-0.5 text-[11px] text-[#475569]">
                    {activeCriterion.rubric[lvl]}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveRubricKey(null)}
            className="hidden shrink-0 rounded-md border border-[#DDE3EA] bg-white px-3 py-1.5 text-xs font-semibold text-[#112A46] transition-colors hover:bg-[#F4F6F9] lg:inline-flex"
          >
            Tutup Rubrik
          </button>
        </div>
      )}

      {draftError && showQuickAddRow && (
        <div className="no-print rounded-md border border-[#8B1E24]/30 bg-[#FBEAEA] px-3.5 py-2 text-xs font-medium text-[#8B1E24]">
          {draftError}
        </div>
      )}

      <div className="print-table-wrap overflow-x-auto rounded-md border border-[#DDE3EA] bg-white matrix-scroll">
        <table className="w-full min-w-[1280px] border-collapse text-left text-[12.5px]">
          <thead>
            <tr className="bg-[#112A46] text-white">
              <th className="sticky left-0 z-20 w-[88px] border-b border-r border-[#244264] bg-[#112A46] px-3 py-3 align-bottom font-semibold">
                <button
                  type="button"
                  onClick={() => onSort('kode')}
                  className="flex items-center gap-1.5 whitespace-nowrap text-left text-[11.5px] font-semibold text-white hover:text-[#CBD5E1] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                >
                  <span>Kode</span>
                  {renderSortIcon('kode')}
                </button>
              </th>

              <th className="sticky left-[88px] z-20 min-w-[260px] max-w-[320px] border-b border-r border-[#244264] bg-[#112A46] px-3 py-3 align-bottom font-semibold">
                <button
                  type="button"
                  onClick={() => onSort('indikator')}
                  className="flex items-center gap-1.5 text-left text-[11.5px] font-semibold text-white hover:text-[#CBD5E1] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                >
                  <span>Indikator / Area Layanan Cleaning Service</span>
                  {renderSortIcon('indikator')}
                </button>
              </th>

              {CRITERIA_LIST.map((crit) => {
                const isActive = activeRubricKey === crit.key;
                return (
                  <th
                    key={crit.key}
                    className={`w-[88px] border-b border-r border-[#244264] px-2 py-2.5 align-bottom text-center transition-colors ${
                      isActive ? 'bg-[#0F6E6E]' : 'bg-[#112A46]'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveRubricKey(isActive ? null : crit.key)
                        }
                        title={`Lihat rubrik skala 1–5 untuk ${crit.label}`}
                        className="no-print inline-flex h-5 w-5 items-center justify-center rounded text-white/75 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                        aria-label={`Lihat rubrik ${crit.label}`}
                      >
                        <Info className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSort(crit.key)}
                        className="flex items-center justify-center gap-1 text-center text-[11px] font-semibold leading-tight text-white hover:text-[#CBD5E1] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                      >
                        <span className="leading-tight">{crit.shortLabel}</span>
                        {renderSortIcon(crit.key)}
                      </button>
                    </div>
                  </th>
                );
              })}

              <th className="w-[82px] border-b border-r border-[#244264] bg-[#0D2138] px-2.5 py-3 align-bottom text-center">
                <button
                  type="button"
                  onClick={() => onSort('total')}
                  className="mx-auto flex items-center justify-center gap-1 whitespace-nowrap text-[11.5px] font-semibold text-white hover:text-[#CBD5E1] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                >
                  <span>Total Skor</span>
                  {renderSortIcon('total')}
                </button>
              </th>

              <th className="w-[156px] border-b border-r border-[#244264] bg-[#112A46] px-3 py-3 align-bottom text-center text-[11.5px] font-semibold text-white">
                Kategori Prioritas
              </th>

              <th className="min-w-[148px] border-b border-r border-[#244264] bg-[#112A46] px-3 py-3 align-bottom text-[11.5px] font-semibold text-white">
                Target / SLA Acuan
              </th>

              <th className="min-w-[138px] border-b border-r border-[#244264] bg-[#112A46] px-3 py-3 align-bottom text-[11.5px] font-semibold text-white">
                Penanggung Jawab
              </th>

              <th className="no-print w-[112px] border-b border-[#244264] bg-[#112A46] px-2.5 py-3 align-bottom text-center text-[11.5px] font-semibold text-white">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody>
            {indicators.length === 0 ? (
              <tr>
                <td colSpan={15} className="px-6 py-12 text-center text-sm text-[#475569]">
                  {allIndicatorsCount === 0 ? (
                    <p>Belum ada indikator. Klik <strong>Input Manual</strong> atau <strong>Tambah Indikator</strong> untuk mulai menilai.</p>
                  ) : (
                    <div className="space-y-2">
                      <p>Tidak ada indikator yang cocok dengan pencarian atau filter aktif.</p>
                      <button
                        type="button"
                        onClick={onClearFilters}
                        className="rounded-md border border-[#DDE3EA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#112A46] hover:bg-[#F4F6F9]"
                      >
                        Tampilkan Semua Indikator
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              indicators.map((ind) => {
                const total = calculateTotalScore(ind.scores);
                const priority = getPriorityDefinition(total);

                return (
                  <tr
                    key={ind.id}
                    className="group border-b border-[#E5EAF0] transition-colors hover:bg-[#F8FAFC]"
                  >
                    <td className="sticky left-0 z-10 border-r border-[#E5EAF0] bg-white px-3 py-2 font-mono text-xs font-semibold text-[#112A46] tabular-nums transition-colors group-hover:bg-[#F8FAFC]">
                      {ind.kode}
                    </td>

                    <td className="sticky left-[88px] z-10 border-r border-[#E5EAF0] bg-white px-2.5 py-1.5 text-[#0F172A] transition-colors group-hover:bg-[#F8FAFC]">
                      <input
                        type="text"
                        value={ind.indikator}
                        onChange={(e) =>
                          onInlineFieldChange(ind.id, 'indikator', e.target.value)
                        }
                        aria-label={`Nama indikator ${ind.kode}`}
                        title="Klik untuk mengedit nama indikator langsung"
                        className="w-full rounded border border-transparent bg-transparent px-1 py-1 text-[12.5px] font-medium leading-snug text-[#0F172A] hover:border-[#DDE3EA] focus:border-[#0F6E6E] focus:bg-white focus:outline-none"
                      />
                      {ind.catatan && (
                        <div className="px-1 text-[11px] text-[#64748B] line-clamp-1">
                          {ind.catatan}
                        </div>
                      )}
                    </td>

                    {CRITERIA_LIST.map((crit) => {
                      const val = ind.scores[crit.key];
                      const rubricDesc = crit.rubric[val];
                      return (
                        <td
                          key={crit.key}
                          className={`border-r border-[#E5EAF0] p-1 text-center ${getScoreCellTone(val)}`}
                          title={`${crit.label} — Skor ${val} (${SCORE_LEVEL_LABELS[val]}): ${rubricDesc}`}
                        >
                          <select
                            value={val}
                            onChange={(e) =>
                              onScoreChange(
                                ind.id,
                                crit.key,
                                Number(e.target.value) as ScoreValue
                              )
                            }
                            aria-label={`Skor ${crit.label} untuk ${ind.kode}`}
                            className="h-9 w-full cursor-pointer rounded bg-transparent text-center font-mono text-[13px] font-semibold tabular-nums transition-colors hover:bg-black/5 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
                          >
                            {SCORE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt} className="bg-white text-[#0F172A]">
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                      );
                    })}

                    <td className="border-r border-[#E5EAF0] bg-[#F8FAFC] px-2.5 py-2 text-center font-mono text-[14px] font-bold text-[#112A46] tabular-nums">
                      {total}
                    </td>

                    <td
                      className={`border-r border-[#E5EAF0] px-2.5 py-2 text-center text-[12px] font-semibold whitespace-nowrap ${priority.bgClass} ${priority.textClass}`}
                    >
                      {priority.label}
                    </td>

                    <td className="border-r border-[#E5EAF0] px-1.5 py-1.5 text-[12px] text-[#334155]">
                      <input
                        type="text"
                        value={ind.targetSla}
                        onChange={(e) =>
                          onInlineFieldChange(ind.id, 'targetSla', e.target.value)
                        }
                        placeholder="Contoh: ≥ 95%"
                        aria-label={`Target SLA ${ind.kode}`}
                        title="Klik untuk mengedit Target / SLA langsung"
                        className="w-full rounded border border-transparent bg-transparent px-1.5 py-1 text-[12px] text-[#334155] hover:border-[#DDE3EA] focus:border-[#0F6E6E] focus:bg-white focus:outline-none"
                      />
                    </td>

                    <td className="border-r border-[#E5EAF0] px-1.5 py-1.5 text-[12px] text-[#334155]">
                      <input
                        type="text"
                        value={ind.penanggungJawab}
                        onChange={(e) =>
                          onInlineFieldChange(ind.id, 'penanggungJawab', e.target.value)
                        }
                        placeholder="Contoh: CS & IPCN"
                        aria-label={`Penanggung jawab ${ind.kode}`}
                        title="Klik untuk mengedit Penanggung Jawab langsung"
                        className="w-full rounded border border-transparent bg-transparent px-1.5 py-1 text-[12px] text-[#334155] hover:border-[#DDE3EA] focus:border-[#0F6E6E] focus:bg-white focus:outline-none"
                      />
                    </td>

                    <td className="no-print px-2 py-2 text-center">
                      <div className="flex items-center justify-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onOpenImp(ind)}
                          title="Buka / cetak Profil IMP"
                          aria-label={`Profil IMP ${ind.kode}`}
                          className="flex h-7 w-7 items-center justify-center rounded text-[#475569] transition-colors hover:bg-[#E6F2F2] hover:text-[#0F6E6E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(ind)}
                          title="Edit lengkap dengan panduan rubrik"
                          aria-label={`Edit ${ind.kode}`}
                          className="flex h-7 w-7 items-center justify-center rounded text-[#475569] transition-colors hover:bg-[#EDF1F5] hover:text-[#112A46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicate(ind)}
                          title="Duplikasi baris"
                          aria-label={`Duplikasi ${ind.kode}`}
                          className="flex h-7 w-7 items-center justify-center rounded text-[#475569] transition-colors hover:bg-[#EDF1F5] hover:text-[#112A46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(ind)}
                          title="Hapus indikator"
                          aria-label={`Hapus ${ind.kode}`}
                          className="flex h-7 w-7 items-center justify-center rounded text-[#475569] transition-colors hover:bg-[#FBEAEA] hover:text-[#8B1E24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B1E24]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}

            {/* Inline Quick Manual Input Row */}
            {showQuickAddRow ? (
              <tr className="no-print border-b border-[#0F6E6E]/40 bg-[#F0F9F9]">
                <td className="sticky left-0 z-10 border-r border-[#CBD5E1] bg-[#F0F9F9] p-1.5">
                  <input
                    type="text"
                    value={draftKode}
                    onChange={(e) => setDraftKode(e.target.value)}
                    onKeyDown={handleDraftKeyDown}
                    placeholder="CS-011"
                    aria-label="Kode indikator baru"
                    className="h-8 w-full rounded border border-[#0F6E6E]/50 bg-white px-2 font-mono text-xs font-semibold text-[#112A46] focus:border-[#0F6E6E] focus:outline-none"
                  />
                </td>
                <td className="sticky left-[88px] z-10 border-r border-[#CBD5E1] bg-[#F0F9F9] p-1.5">
                  <input
                    type="text"
                    autoFocus
                    value={draftIndikator}
                    onChange={(e) => setDraftIndikator(e.target.value)}
                    onKeyDown={handleDraftKeyDown}
                    placeholder="Ketik nama indikator / area layanan..."
                    aria-label="Nama indikator baru"
                    className="h-8 w-full rounded border border-[#0F6E6E]/50 bg-white px-2 text-xs text-[#0F172A] focus:border-[#0F6E6E] focus:outline-none"
                  />
                </td>
                {CRITERIA_LIST.map((crit) => (
                  <td key={crit.key} className="border-r border-[#CBD5E1] p-1">
                    <select
                      value={draftScores[crit.key]}
                      onChange={(e) =>
                        setDraftScores((prev) => ({
                          ...prev,
                          [crit.key]: Number(e.target.value) as ScoreValue,
                        }))
                      }
                      aria-label={`Skor baru ${crit.label}`}
                      className="h-8 w-full rounded border border-[#0F6E6E]/40 bg-white text-center font-mono text-xs font-bold text-[#112A46] focus:border-[#0F6E6E] focus:outline-none"
                    >
                      {SCORE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                ))}
                <td className="border-r border-[#CBD5E1] px-2 text-center font-mono text-[13px] font-bold text-[#112A46] tabular-nums">
                  {draftTotal}
                </td>
                <td
                  className={`border-r border-[#CBD5E1] px-2 text-center text-[11.5px] font-semibold whitespace-nowrap ${draftPriority.bgClass} ${draftPriority.textClass}`}
                >
                  {draftPriority.label}
                </td>
                <td className="border-r border-[#CBD5E1] p-1.5">
                  <input
                    type="text"
                    value={draftTarget}
                    onChange={(e) => setDraftTarget(e.target.value)}
                    onKeyDown={handleDraftKeyDown}
                    placeholder="Target / SLA"
                    aria-label="Target SLA baru"
                    className="h-8 w-full rounded border border-[#0F6E6E]/50 bg-white px-2 text-xs text-[#0F172A] focus:border-[#0F6E6E] focus:outline-none"
                  />
                </td>
                <td className="border-r border-[#CBD5E1] p-1.5">
                  <input
                    type="text"
                    value={draftPj}
                    onChange={(e) => setDraftPj(e.target.value)}
                    onKeyDown={handleDraftKeyDown}
                    placeholder="PJ"
                    aria-label="Penanggung jawab baru"
                    className="h-8 w-full rounded border border-[#0F6E6E]/50 bg-white px-2 text-xs text-[#0F172A] focus:border-[#0F6E6E] focus:outline-none"
                  />
                </td>
                <td className="p-1.5 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={handleSaveQuickAdd}
                      title="Simpan baris (Enter)"
                      aria-label="Simpan baris baru"
                      className="flex h-8 w-8 items-center justify-center rounded bg-[#0F6E6E] text-white hover:bg-[#0C5A5A]"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowQuickAddRow(false);
                        setDraftError('');
                      }}
                      title="Batal (Esc)"
                      aria-label="Batalkan baris baru"
                      className="flex h-8 w-8 items-center justify-center rounded border border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F4F6F9]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              <tr className="no-print border-b border-[#E5EAF0] bg-[#FAFBFD]">
                <td colSpan={15} className="px-3 py-2">
                  <button
                    type="button"
                    onClick={handleOpenQuickAdd}
                    className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-[#0F6E6E]/60 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F6E6E] transition-colors hover:bg-[#F0F9F9]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Input Manual Baris Baru di Tabel ({suggestedNextCode})</span>
                  </button>
                  <span className="ml-3 text-[11.5px] text-[#64748B]">
                    Tip: Anda juga bisa langsung mengklik teks Indikator, skor 1–5, Target / SLA, atau PJ di tabel untuk mengedit manual.
                  </span>
                </td>
              </tr>
            )}
          </tbody>

          <tfoot>
            <tr className="border-t-2 border-[#112A46] bg-[#EDF1F5] font-semibold text-[#112A46]">
              <td className="sticky left-0 z-10 border-r border-[#CBD5E1] bg-[#EDF1F5] px-3 py-2.5 text-[11px] font-bold tracking-tight whitespace-nowrap">
                RATA-RATA
              </td>
              <td className="sticky left-[88px] z-10 border-r border-[#CBD5E1] bg-[#EDF1F5] px-3 py-2.5 text-[12px] font-semibold text-[#112A46]">
                Rata-rata skor indikator Cleaning Service ({count} baris)
              </td>
              {criteriaAverages.map((avg, idx) => (
                <td
                  key={CRITERIA_LIST[idx].key}
                  className="border-r border-[#CBD5E1] px-2 py-2.5 text-center font-mono text-[12.5px] font-bold tabular-nums"
                >
                  {formatIndonesianDecimal(avg, 1)}
                </td>
              ))}
              <td className="border-r border-[#CBD5E1] bg-[#E2E8F0] px-2.5 py-2.5 text-center font-mono text-[13.5px] font-bold text-[#112A46] tabular-nums">
                {formatIndonesianDecimal(totalAverage, 1)}
              </td>
              <td colSpan={4} className="px-3 py-2.5 text-[11.5px] font-normal text-[#475569]">
                Skor maksimal 40 (8 kriteria × 5). Klik ikon info pada judul kriteria untuk melihat rubrik penilaian.
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
