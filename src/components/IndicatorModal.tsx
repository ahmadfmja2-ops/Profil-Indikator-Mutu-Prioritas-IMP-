import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CRITERIA_LIST,
  SCORE_LEVEL_LABELS,
  calculateTotalScore,
  getPriorityDefinition,
} from '../data/gradingData';
import { CriterionKey, GradingIndicator, ScoreValue, ScoresMap } from '../types';

interface IndicatorModalProps {
  open: boolean;
  initialIndicator: GradingIndicator | null;
  suggestedCode: string;
  onClose: () => void;
  onSave: (data: Omit<GradingIndicator, 'id'>, existingId?: string) => void;
}

const DEFAULT_SCORES: ScoresMap = {
  risikoInfeksi: 3,
  frekuensiPaparan: 3,
  dampakOperasional: 3,
  ketersediaanBackup: 3,
  kemudahanPengukuran: 3,
  kepatuhanRegulasi: 3,
  tujuanStrategis: 3,
  dampakKepuasan: 3,
};

export const IndicatorModal: React.FC<IndicatorModalProps> = ({
  open,
  initialIndicator,
  suggestedCode,
  onClose,
  onSave,
}) => {
  const [kode, setKode] = useState('');
  const [indikator, setIndikator] = useState('');
  const [targetSla, setTargetSla] = useState('');
  const [penanggungJawab, setPenanggungJawab] = useState('');
  const [catatan, setCatatan] = useState('');
  const [scores, setScores] = useState<ScoresMap>(DEFAULT_SCORES);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialIndicator) {
      setKode(initialIndicator.kode);
      setIndikator(initialIndicator.indikator);
      setTargetSla(initialIndicator.targetSla);
      setPenanggungJawab(initialIndicator.penanggungJawab);
      setCatatan(initialIndicator.catatan || '');
      setScores({ ...initialIndicator.scores });
    } else {
      setKode(suggestedCode);
      setIndikator('');
      setTargetSla('≥ 95%');
      setPenanggungJawab('Koordinator CS');
      setCatatan('');
      setScores({ ...DEFAULT_SCORES });
    }
    setError('');
  }, [open, initialIndicator, suggestedCode]);

  if (!open) return null;

  const total = calculateTotalScore(scores);
  const priority = getPriorityDefinition(total);

  const handleScoreChange = (key: CriterionKey, val: ScoreValue) => {
    setScores((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kode.trim() || !indikator.trim()) {
      setError('Kode dan nama indikator wajib diisi.');
      return;
    }
    onSave(
      {
        kode: kode.trim(),
        indikator: indikator.trim(),
        targetSla: targetSla.trim(),
        penanggungJawab: penanggungJawab.trim(),
        catatan: catatan.trim(),
        scores,
      },
      initialIndicator?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="indicator-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-lg border border-[#DDE3EA] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DDE3EA] px-6 py-4">
          <div>
            <h2 id="indicator-modal-title" className="text-lg font-bold text-[#112A46]">
              {initialIndicator ? `Edit Indikator (${initialIndicator.kode})` : 'Tambah Indikator Baru'}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Total sementara:{' '}
              <span className="font-mono font-bold text-[#112A46] tabular-nums">
                {total} / 40
              </span>{' '}
              ·{' '}
              <span className={`font-semibold ${priority.textClass}`}>
                {priority.label}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#475569] hover:bg-[#F4F6F9] hover:text-[#0F172A]"
            aria-label="Tutup form indikator"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="rounded-md border border-[#8B1E24]/30 bg-[#FBEAEA] px-3.5 py-2.5 text-xs font-medium text-[#8B1E24]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-[#112A46]">
                Kode
              </label>
              <input
                type="text"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                placeholder="CS-011"
                className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 font-mono text-sm text-[#0F172A] focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
                required
              />
            </div>

            <div className="sm:col-span-9">
              <label className="mb-1 block text-xs font-semibold text-[#112A46]">
                Indikator / Area Layanan Cleaning Service
              </label>
              <input
                type="text"
                value={indikator}
                onChange={(e) => setIndikator(e.target.value)}
                placeholder="Contoh: Kebersihan ruang radiologi & laboratorium"
                className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0F172A] focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
                required
              />
            </div>

            <div className="sm:col-span-6">
              <label className="mb-1 block text-xs font-semibold text-[#112A46]">
                Target / SLA Acuan
              </label>
              <input
                type="text"
                value={targetSla}
                onChange={(e) => setTargetSla(e.target.value)}
                placeholder="Contoh: ≥ 95% / shift"
                className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0F172A] focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
              />
            </div>

            <div className="sm:col-span-6">
              <label className="mb-1 block text-xs font-semibold text-[#112A46]">
                Penanggung Jawab
              </label>
              <input
                type="text"
                value={penanggungJawab}
                onChange={(e) => setPenanggungJawab(e.target.value)}
                placeholder="Contoh: CS & IPCN"
                className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0F172A] focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
              />
            </div>

            <div className="sm:col-span-12">
              <label className="mb-1 block text-xs font-semibold text-[#112A46]">
                Catatan Tambahan (Opsional)
              </label>
              <input
                type="text"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Catatan konsensus IPCN / Kesling / jadwal khusus"
                className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm text-[#0F172A] focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
              />
            </div>
          </div>

          <div className="border-t border-[#DDE3EA] pt-4">
            <h3 className="mb-3 text-sm font-bold text-[#112A46]">
              Penilaian 8 Kriteria (Skala 1–5)
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {CRITERIA_LIST.map((crit) => {
                const current = scores[crit.key];
                return (
                  <div
                    key={crit.key}
                    className="rounded-md border border-[#DDE3EA] bg-[#F8FAFC] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#112A46]">
                        {crit.label}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#0F6E6E] tabular-nums">
                        {current} ({SCORE_LEVEL_LABELS[current]})
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-1">
                      {([1, 2, 3, 4, 5] as ScoreValue[]).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => handleScoreChange(crit.key, lvl)}
                          className={`h-8 flex-1 rounded font-mono text-xs font-bold transition-colors ${
                            current === lvl
                              ? 'bg-[#112A46] text-white'
                              : 'border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#EDF1F5]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-[11px] leading-snug text-[#475569]">
                      {crit.rubric[current]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[#DDE3EA] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#DDE3EA] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F4F6F9]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#112A46] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#193B61]"
            >
              {initialIndicator ? 'Simpan Perubahan' : 'Tambahkan Indikator'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
