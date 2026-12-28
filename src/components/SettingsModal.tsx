import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { COMPANY_LOGO_SRC } from '../data/gradingData';
import { AppHeaderSettings } from '../types';

interface SettingsModalProps {
  open: boolean;
  settings: AppHeaderSettings;
  onClose: () => void;
  onSave: (settings: AppHeaderSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<AppHeaderSettings>(settings);

  useEffect(() => {
    if (open) setForm(settings);
  }, [open, settings]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      companyName: form.companyName.trim() || 'PT. Magali Jaya Abadi',
      hospitalName: form.hospitalName.trim() || 'Rumah Sakit Umum',
      unitName: form.unitName.trim() || 'Unit Cleaning Service & PPI/Kesling',
      year: form.year.trim() || '2027',
      matrixTitle:
        form.matrixTitle.trim() ||
        'MATRIKS GRADING PRIORITAS MUTU — CLEANING SERVICE RUMAH SAKIT (2027)',
      subtitle:
        form.subtitle.trim() ||
        'Penilaian 8 kriteria (skala 1–5, skor maks 40) • Acuan prioritas IMP/KPI unit Cleaning Service & PPI/Kesling',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[#DDE3EA] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DDE3EA] px-6 py-4">
          <div className="flex items-center gap-3">
            <img
              src={COMPANY_LOGO_SRC}
              alt="Logo PT. Magali Jaya Abadi"
              className="h-9 w-9 rounded bg-white object-contain"
              referrerPolicy="no-referrer"
            />
            <h2 id="settings-modal-title" className="text-lg font-bold text-[#112A46]">
              Identitas Perusahaan & Rumah Sakit
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#475569] hover:bg-[#F4F6F9]"
            aria-label="Tutup pengaturan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#112A46]">
              Nama Perusahaan / Pengelola
            </label>
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#112A46]">
              Nama Rumah Sakit
            </label>
            <input
              type="text"
              value={form.hospitalName}
              onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
              className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#112A46]">
                Unit / Komite
              </label>
              <input
                type="text"
                value={form.unitName}
                onChange={(e) => setForm({ ...form, unitName: e.target.value })}
                className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#112A46]">
                Tahun Periode
              </label>
              <input
                type="text"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 font-mono text-sm focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#112A46]">
              Judul Utama Matriks
            </label>
            <input
              type="text"
              value={form.matrixTitle}
              onChange={(e) => setForm({ ...form, matrixTitle: e.target.value })}
              className="h-9 w-full rounded-md border border-[#CBD5E1] px-3 text-sm focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#112A46]">
              Subjudul / Keterangan
            </label>
            <textarea
              rows={2}
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="w-full rounded-md border border-[#CBD5E1] px-3 py-2 text-sm focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#DDE3EA] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#DDE3EA] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F4F6F9]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#112A46] px-5 py-2 text-xs font-semibold text-white hover:bg-[#193B61]"
            >
              Simpan Identitas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
