import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileUp,
  HelpCircle,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Settings,
  X,
} from 'lucide-react';
import {
  COMPANY_LOGO_SRC,
  MANUAL_INPUT_STEPS,
  PRIORITY_LIST,
  calculateTotalScore,
  formatIndonesianDecimal,
  generateNextCode,
  getPriorityDefinition,
} from './data/gradingData';
import {
  ActiveView,
  AppHeaderSettings,
  CriterionKey,
  GradingIndicator,
  ImpProfileData,
  PriorityKey,
  ScoreValue,
  StoredAppData,
} from './types';
import { createDefaultStoredData, loadStoredData, saveStoredData } from './utils/storage';
import { exportToCsv, exportToExcel, exportToJson, importFromFile } from './utils/exportImport';
import { usePWAInstall } from './hooks/usePWAInstall';
import { MatrixTable, SortDirection, SortField } from './components/MatrixTable';
import { PrioritySummaryPanel } from './components/PrioritySummaryPanel';
import { ScoreBarChart } from './components/ScoreBarChart';
import { RubricGuideView } from './components/RubricGuideView';
import { AnalyticsView } from './components/AnalyticsView';
import { ImpProfileView } from './components/ImpProfileView';
import { IndicatorModal } from './components/IndicatorModal';
import { SettingsModal } from './components/SettingsModal';
import { ConfirmModal } from './components/ConfirmModal';
import { PWAInstallModal } from './components/PWAInstallModal';
import { OfflineBanner } from './components/OfflineBanner';

const NAV_ITEMS: { key: ActiveView; label: string }[] = [
  { key: 'matriks', label: 'Matriks' },
  { key: 'analisis', label: 'Analisis' },
  { key: 'rubrik', label: 'Rubrik' },
  { key: 'imp', label: 'Profil IMP' },
];

export default function App() {
  const initialData = useMemo(() => loadStoredData(), []);
  const [settings, setSettings] = useState<AppHeaderSettings>(initialData.settings);
  const [indicators, setIndicators] = useState<GradingIndicator[]>(initialData.indicators);
  const [impProfiles, setImpProfiles] = useState<Record<string, ImpProfileData>>(
    initialData.impProfiles
  );
  const [activeView, setActiveView] = useState<ActiveView>('matriks');
  const [selectedImpId, setSelectedImpId] = useState<string | null>(
    initialData.indicators[0]?.id || null
  );

  // Filters & sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<PriorityKey | 'ALL'>('ALL');
  const [sortField, setSortField] = useState<SortField>('kode');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Menus & Modals
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [indicatorModalOpen, setIndicatorModalOpen] = useState(false);
  const [editingIndicator, setEditingIndicator] = useState<GradingIndicator | null>(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GradingIndicator | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [showGuidePanel, setShowGuidePanel] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const showToast = (message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  // Persist to localStorage on every change
  useEffect(() => {
    const payload: StoredAppData = {
      version: 1,
      settings,
      indicators,
      impProfiles,
      lastSavedAt: new Date().toISOString(),
    };
    saveStoredData(payload);
  }, [settings, indicators, impProfiles]);

  // Close export dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    if (exportMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [exportMenuOpen]);

  // Filtered & sorted indicators
  const filteredIndicators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = indicators.filter((ind) => {
      const total = calculateTotalScore(ind.scores);
      const priority = getPriorityDefinition(total);
      if (priorityFilter !== 'ALL' && priority.key !== priorityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        ind.kode.toLowerCase().includes(q) ||
        ind.indikator.toLowerCase().includes(q) ||
        ind.penanggungJawab.toLowerCase().includes(q) ||
        ind.targetSla.toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'kode') {
        cmp = a.kode.localeCompare(b.kode, 'id', { numeric: true });
      } else if (sortField === 'indikator') {
        cmp = a.indikator.localeCompare(b.indikator, 'id');
      } else if (sortField === 'total') {
        cmp = calculateTotalScore(a.scores) - calculateTotalScore(b.scores);
      } else {
        cmp = a.scores[sortField] - b.scores[sortField];
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [indicators, searchQuery, priorityFilter, sortField, sortDirection]);

  // Summary counts across all indicators
  const summaryStats = useMemo(() => {
    const counts: Record<PriorityKey, number> = { P1: 0, P2: 0, P3: 0, P4: 0 };
    let sum = 0;
    for (const ind of indicators) {
      const total = calculateTotalScore(ind.scores);
      sum += total;
      counts[getPriorityDefinition(total).key] += 1;
    }
    return {
      totalCount: indicators.length,
      counts,
      average: indicators.length ? sum / indicators.length : 0,
    };
  }, [indicators]);

  // Handlers
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'total' || field === 'kode' ? (field === 'total' ? 'desc' : 'asc') : 'desc');
    }
  };

  const handleScoreChange = (
    indicatorId: string,
    criterion: CriterionKey,
    score: ScoreValue
  ) => {
    setIndicators((prev) =>
      prev.map((ind) =>
        ind.id === indicatorId
          ? { ...ind, scores: { ...ind.scores, [criterion]: score } }
          : ind
      )
    );
  };

  const handleInlineFieldChange = (
    indicatorId: string,
    field: 'indikator' | 'targetSla' | 'penanggungJawab',
    value: string
  ) => {
    setIndicators((prev) =>
      prev.map((ind) =>
        ind.id === indicatorId ? { ...ind, [field]: value } : ind
      )
    );
  };

  const handleQuickAdd = (data: Omit<GradingIndicator, 'id'>) => {
    const newItem: GradingIndicator = {
      ...data,
      id: `ind-${Date.now()}`,
    };
    setIndicators((prev) => [...prev, newItem]);
    showToast(`Indikator ${data.kode} ditambahkan secara manual.`);
  };

  const handleSaveIndicator = (
    data: Omit<GradingIndicator, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      setIndicators((prev) =>
        prev.map((ind) => (ind.id === existingId ? { ...data, id: existingId } : ind))
      );
      showToast(`Indikator ${data.kode} diperbarui.`);
    } else {
      const newItem: GradingIndicator = {
        ...data,
        id: `ind-${Date.now()}`,
      };
      setIndicators((prev) => [...prev, newItem]);
      showToast(`Indikator ${data.kode} ditambahkan.`);
    }
  };

  const handleDuplicateIndicator = (ind: GradingIndicator) => {
    const nextCode = generateNextCode(indicators);
    const copy: GradingIndicator = {
      ...ind,
      id: `ind-${Date.now()}`,
      kode: nextCode,
      indikator: `${ind.indikator} (Salinan)`,
      scores: { ...ind.scores },
    };
    setIndicators((prev) => [...prev, copy]);
    showToast(`Indikator disalin sebagai ${nextCode}.`);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setIndicators((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setImpProfiles((prev) => {
      const copy = { ...prev };
      delete copy[deleteTarget.id];
      return copy;
    });
    showToast(`Indikator ${deleteTarget.kode} dihapus.`);
    setDeleteTarget(null);
  };

  const handleOpenImp = (ind: GradingIndicator) => {
    setSelectedImpId(ind.id);
    setActiveView('imp');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateImpProfile = (indicatorId: string, profile: ImpProfileData) => {
    setImpProfiles((prev) => ({ ...prev, [indicatorId]: profile }));
  };

  const handleExportExcel = () => {
    exportToExcel(indicators, settings);
    setExportMenuOpen(false);
    showToast('File Excel (.xlsx) berhasil diunduh.');
  };

  const handleExportCsv = () => {
    exportToCsv(indicators, settings);
    setExportMenuOpen(false);
    showToast('File CSV berhasil diunduh.');
  };

  const handleExportJson = () => {
    exportToJson({
      version: 1,
      settings,
      indicators,
      impProfiles,
      lastSavedAt: new Date().toISOString(),
    });
    setExportMenuOpen(false);
    showToast('Backup JSON berhasil diunduh.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await importFromFile(file);
      setIndicators(result.indicators);
      if (result.settings) {
        setSettings((prev) => ({ ...prev, ...result.settings }));
      }
      if (result.impProfiles) {
        setImpProfiles(result.impProfiles);
      }
      showToast(`${result.indicators.length} indikator berhasil diimpor.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membaca file.';
      showToast(msg, 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleResetDefault = () => {
    const fresh = createDefaultStoredData();
    setSettings(fresh.settings);
    setIndicators(fresh.indicators);
    setImpProfiles({});
    setSearchQuery('');
    setPriorityFilter('ALL');
    setSortField('kode');
    setSortDirection('asc');
    setResetConfirmOpen(false);
    showToast('Data dikembalikan ke template standar 2027.');
  };

  const handlePrimaryHeaderAction = () => {
    if (isInstalled) {
      handleExportExcel();
    } else if (isInstallable) {
      install().then((ok) => {
        if (ok) showToast('Aplikasi berhasil dipasang.');
      });
    } else {
      setInstallModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0F172A]">
      {/* Strict 1-row, 3-zone Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-[#DDE3EA] bg-white">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('matriks')}
            className="whitespace-nowrap shrink-0 font-[Plus_Jakarta_Sans] text-[17px] font-extrabold tracking-tight text-[#112A46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
          >
            Mutu CS RS
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveView(item.key)}
                  className={`relative h-14 whitespace-nowrap shrink-0 text-[13.5px] font-medium transition-colors focus-visible:outline-none ${
                    active
                      ? 'font-semibold text-[#112A46]'
                      : 'text-[#475569] hover:text-[#112A46]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#112A46]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={handlePrimaryHeaderAction}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#112A46] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#193B61] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E] focus-visible:ring-offset-2"
            >
              {isInstalled ? (
                <>
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>Export Excel</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>Instal Aplikasi</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile compact nav row */}
        <nav
          aria-label="Navigasi mobile"
          className="flex items-center gap-1 overflow-x-auto border-t border-[#EDF1F5] px-3 py-1.5 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveView(item.key)}
                className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#112A46] text-white'
                    : 'text-[#475569] hover:bg-[#F4F6F9]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="print-full-width mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {activeView === 'matriks' && (
          <div className="space-y-5">
            {/* Title block with PT. Magali Jaya Abadi logo matching Image 1 */}
            <div className="flex flex-col justify-between gap-3 border-b border-[#DDE3EA] pb-4 lg:flex-row lg:items-center">
              <div className="flex min-w-0 items-center gap-4">
                <img
                  src={COMPANY_LOGO_SRC}
                  alt={`Logo ${settings.companyName}`}
                  className="h-14 w-14 shrink-0 rounded-md border border-[#DDE3EA] bg-white p-1 object-contain sm:h-16 sm:w-16"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#475569]">
                    <strong className="font-semibold text-[#112A46]">{settings.companyName}</strong>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {settings.hospitalName}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {settings.unitName}
                  </p>
                  <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-[#112A46] sm:text-[22px] [text-wrap:balance]">
                    {settings.matrixTitle}
                  </h1>
                  <p className="mt-0.5 text-[13px] italic text-[#475569]">
                    {settings.subtitle}
                  </p>
                </div>
              </div>
              <div className="no-print flex shrink-0 flex-wrap items-center gap-2 self-start lg:self-auto">
                <button
                  type="button"
                  onClick={() => setShowGuidePanel((v) => !v)}
                  className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md border px-3.5 text-xs font-semibold transition-colors ${
                    showGuidePanel
                      ? 'border-[#0F6E6E] bg-[#F0F9F9] text-[#0F6E6E]'
                      : 'border-[#DDE3EA] bg-white text-[#112A46] hover:bg-[#F4F6F9]'
                  }`}
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Cara Pengisian</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsModalOpen(true)}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-[#DDE3EA] bg-white px-3.5 text-xs font-semibold text-[#112A46] transition-colors hover:bg-[#F4F6F9]"
                >
                  <Settings className="h-3.5 w-3.5 text-[#475569]" />
                  <span>Identitas RS</span>
                </button>
              </div>
            </div>

            {/* Toggleable Quick Manual Input & Filling Guide */}
            {showGuidePanel && (
              <div className="no-print rounded-md border border-[#0F6E6E]/30 bg-white p-4">
                <div className="flex items-center justify-between gap-2 border-b border-[#EDF1F5] pb-2.5">
                  <h2 className="text-[13.5px] font-bold text-[#112A46]">
                    Panduan Cara Pengisian & Input Manual
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowGuidePanel(false)}
                    className="rounded p-1 text-[#64748B] hover:bg-[#F4F6F9] hover:text-[#112A46]"
                    aria-label="Tutup panduan pengisian"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {MANUAL_INPUT_STEPS.map((step) => (
                    <div
                      key={step.title}
                      className="rounded border border-[#E5EAF0] bg-[#F8FAFC] p-3"
                    >
                      <p className="text-xs font-bold text-[#112A46]">{step.title}</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-[#475569]">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Clean unboxed KPI Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-md border border-[#DDE3EA] bg-white px-4 py-3">
                <div className="text-[11.5px] font-medium text-[#64748B]">
                  Total Indikator
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-[#112A46] tabular-nums">
                  {summaryStats.totalCount}
                </div>
              </div>
              <div className="rounded-md border border-[#DDE3EA] bg-white px-4 py-3">
                <div className="text-[11.5px] font-medium text-[#8B1E24]">
                  Prioritas Utama (P1)
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-[#8B1E24] tabular-nums">
                  {summaryStats.counts.P1}
                </div>
              </div>
              <div className="rounded-md border border-[#DDE3EA] bg-white px-4 py-3">
                <div className="text-[11.5px] font-medium text-[#7A4F01]">
                  Tinggi (P2)
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-[#7A4F01] tabular-nums">
                  {summaryStats.counts.P2}
                </div>
              </div>
              <div className="rounded-md border border-[#DDE3EA] bg-white px-4 py-3">
                <div className="text-[11.5px] font-medium text-[#14532D]">
                  Sedang (P3)
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-[#14532D] tabular-nums">
                  {summaryStats.counts.P3}
                </div>
              </div>
              <div className="rounded-md border border-[#DDE3EA] bg-white px-4 py-3">
                <div className="text-[11.5px] font-medium text-[#475569]">
                  Rendah (P4)
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-[#334155] tabular-nums">
                  {summaryStats.counts.P4}
                </div>
              </div>
              <div className="rounded-md border border-[#DDE3EA] bg-white px-4 py-3">
                <div className="text-[11.5px] font-medium text-[#64748B]">
                  Rata-Rata Skor
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-[#112A46] tabular-nums">
                  {formatIndonesianDecimal(summaryStats.average, 1)}
                  <span className="ml-1 text-xs font-normal text-[#64748B]">/40</span>
                </div>
              </div>
            </div>

            {/* Workspace Toolbar */}
            <div className="no-print flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative w-full sm:w-[270px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari kode, indikator, atau PJ..."
                    aria-label="Cari indikator"
                    className="h-9 w-full rounded-md border border-[#DDE3EA] bg-white pl-9 pr-8 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F6E6E] focus:outline-none focus:ring-1 focus:ring-[#0F6E6E]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Hapus pencarian"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#64748B] hover:text-[#0F172A]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Segmented interactive priority filter */}
                <div
                  className="inline-flex items-center gap-0.5 overflow-x-auto rounded-md border border-[#DDE3EA] bg-[#EDF1F5] p-0.5"
                  role="group"
                  aria-label="Filter kategori prioritas"
                >
                  <button
                    type="button"
                    onClick={() => setPriorityFilter('ALL')}
                    className={`whitespace-nowrap rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      priorityFilter === 'ALL'
                        ? 'bg-white text-[#112A46] shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    Semua ({summaryStats.totalCount})
                  </button>
                  {PRIORITY_LIST.map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setPriorityFilter(p.key)}
                      className={`whitespace-nowrap rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        priorityFilter === p.key
                          ? 'bg-white text-[#112A46] shadow-sm'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {p.key} ({summaryStats.counts[p.key]})
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingIndicator(null);
                    setIndicatorModalOpen(true);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#0F6E6E] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0C5A5A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6E6E]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah Indikator</span>
                </button>

                {/* Export menu */}
                <div className="relative" ref={exportMenuRef}>
                  <button
                    type="button"
                    onClick={() => setExportMenuOpen((v) => !v)}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#DDE3EA] bg-white px-3.5 text-xs font-semibold text-[#112A46] transition-colors hover:bg-[#F4F6F9]"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[#1F7A4C]" />
                    <span>Export / Cetak</span>
                  </button>
                  {exportMenuOpen && (
                    <div className="absolute right-0 z-30 mt-1.5 w-52 rounded-md border border-[#DDE3EA] bg-white py-1 shadow-lg">
                      <button
                        type="button"
                        onClick={handleExportExcel}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#0F172A] hover:bg-[#F4F6F9]"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5 text-[#1F7A4C]" />
                        <span>Download Excel (.xlsx)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleExportCsv}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#0F172A] hover:bg-[#F4F6F9]"
                      >
                        <Download className="h-3.5 w-3.5 text-[#475569]" />
                        <span>Download CSV</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setExportMenuOpen(false);
                          window.print();
                        }}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#0F172A] hover:bg-[#F4F6F9]"
                      >
                        <Printer className="h-3.5 w-3.5 text-[#475569]" />
                        <span>Cetak / Simpan PDF</span>
                      </button>
                      <div className="my-1 border-t border-[#EDF1F5]" />
                      <button
                        type="button"
                        onClick={handleExportJson}
                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-[#475569] hover:bg-[#F4F6F9]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Backup Data (.json)</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Hidden file input for Import */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,.json"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Impor file Excel (.xlsx), CSV, atau backup JSON"
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#DDE3EA] bg-white px-3 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F4F6F9] hover:text-[#112A46]"
                >
                  <FileUp className="h-3.5 w-3.5" />
                  <span>Import</span>
                </button>

                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(true)}
                  title="Kembalikan data ke template awal 2027"
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#DDE3EA] bg-white px-3 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#FBEAEA] hover:text-[#8B1E24]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Interactive Spreadsheet Matrix */}
            <MatrixTable
              indicators={filteredIndicators}
              allIndicatorsCount={indicators.length}
              suggestedNextCode={generateNextCode(indicators)}
              sortField={sortField}
              sortDirection={sortDirection}
              onSort={handleSort}
              onScoreChange={handleScoreChange}
              onInlineFieldChange={handleInlineFieldChange}
              onQuickAdd={handleQuickAdd}
              onEdit={(ind) => {
                setEditingIndicator(ind);
                setIndicatorModalOpen(true);
              }}
              onDuplicate={handleDuplicateIndicator}
              onDelete={(ind) => setDeleteTarget(ind)}
              onOpenImp={handleOpenImp}
              onClearFilters={() => {
                setSearchQuery('');
                setPriorityFilter('ALL');
              }}
            />

            {/* Bottom 2-column summary & chart matching Image 1 */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              <div className="xl:col-span-6">
                <PrioritySummaryPanel
                  indicators={indicators}
                  activeFilter={priorityFilter}
                  onFilterSelect={setPriorityFilter}
                />
              </div>
              <div className="xl:col-span-6">
                <ScoreBarChart indicators={filteredIndicators} height={280} />
              </div>
            </div>
          </div>
        )}

        {activeView === 'analisis' && (
          <AnalyticsView indicators={indicators} onOpenImp={handleOpenImp} />
        )}

        {activeView === 'rubrik' && (
          <RubricGuideView indicators={indicators} settings={settings} />
        )}

        {activeView === 'imp' && (
          <ImpProfileView
            indicators={indicators}
            selectedIndicatorId={selectedImpId}
            onSelectIndicator={setSelectedImpId}
            impProfiles={impProfiles}
            onUpdateImpProfile={handleUpdateImpProfile}
            settings={settings}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print mt-8 border-t border-[#DDE3EA] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-[#64748B] sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src={COMPANY_LOGO_SRC}
              alt={`Logo ${settings.companyName}`}
              className="h-6 w-6 rounded bg-white object-contain"
              referrerPolicy="no-referrer"
            />
            <span>
              <strong className="font-semibold text-[#112A46]">{settings.companyName}</strong>
              <span className="mx-1.5" aria-hidden="true">·</span>
              {settings.matrixTitle} · 100% gratis, berjalan offline di perangkat Anda.
            </span>
          </div>
          <div className="flex items-center gap-4">
            {!isInstalled && (
              <button
                type="button"
                onClick={() => setInstallModalOpen(true)}
                className="font-semibold text-[#112A46] underline-offset-2 hover:underline"
              >
                Cara Instal di HP / Laptop
              </button>
            )}
            <button
              type="button"
              onClick={handleExportExcel}
              className="font-semibold text-[#0F6E6E] underline-offset-2 hover:underline"
            >
              Unduh Excel (.xlsx)
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Feedback */}
      <IndicatorModal
        open={indicatorModalOpen}
        initialIndicator={editingIndicator}
        suggestedCode={generateNextCode(indicators)}
        onClose={() => setIndicatorModalOpen(false)}
        onSave={handleSaveIndicator}
      />

      <SettingsModal
        open={settingsModalOpen}
        settings={settings}
        onClose={() => setSettingsModalOpen(false)}
        onSave={(next) => {
          setSettings(next);
          showToast('Identitas rumah sakit berhasil disimpan.');
        }}
      />

      <PWAInstallModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onInstall={install}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus Indikator ${deleteTarget?.kode || ''}?`}
        message={`Indikator "${deleteTarget?.indikator || ''}" beserta data Profil IMP terkait akan dihapus dari perangkat ini.`}
        confirmLabel="Hapus Indikator"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={resetConfirmOpen}
        title="Kembalikan ke Template Awal 2027?"
        message="Seluruh perubahan indikator dan Profil IMP akan diganti kembali dengan 10 indikator standar Cleaning Service RS (2027). Disarankan backup JSON atau Excel terlebih dahulu."
        confirmLabel="Ya, Reset Data"
        destructive
        onConfirm={handleResetDefault}
        onCancel={() => setResetConfirmOpen(false)}
      />

      <OfflineBanner />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-md border px-4 py-2.5 text-xs font-semibold shadow-lg ${
            toast.tone === 'error'
              ? 'border-[#8B1E24]/30 bg-[#FBEAEA] text-[#8B1E24]'
              : 'border-[#14532D]/20 bg-[#112A46] text-white'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 opacity-75 hover:opacity-100"
            aria-label="Tutup notifikasi"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
