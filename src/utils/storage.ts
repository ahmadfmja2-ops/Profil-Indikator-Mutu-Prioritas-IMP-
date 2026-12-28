import { DEFAULT_INDICATORS, DEFAULT_SETTINGS, clampScore } from '../data/gradingData';
import { AppHeaderSettings, GradingIndicator, ImpProfileData, StoredAppData } from '../types';

const STORAGE_KEY = 'mutu_cs_rs_grading_v1';

export function loadStoredData(): StoredAppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultStoredData();
    }
    const parsed = JSON.parse(raw) as Partial<StoredAppData>;
    if (!parsed || !Array.isArray(parsed.indicators) || parsed.indicators.length === 0) {
      return createDefaultStoredData();
    }
    const sanitizedIndicators: GradingIndicator[] = parsed.indicators.map((ind, idx) => ({
      id: typeof ind.id === 'string' && ind.id ? ind.id : `ind-${Date.now()}-${idx}`,
      kode: typeof ind.kode === 'string' && ind.kode ? ind.kode : `CS-${String(idx + 1).padStart(3, '0')}`,
      indikator: typeof ind.indikator === 'string' ? ind.indikator : 'Indikator baru',
      scores: {
        risikoInfeksi: clampScore(Number(ind.scores?.risikoInfeksi ?? 3)),
        frekuensiPaparan: clampScore(Number(ind.scores?.frekuensiPaparan ?? 3)),
        dampakOperasional: clampScore(Number(ind.scores?.dampakOperasional ?? 3)),
        ketersediaanBackup: clampScore(Number(ind.scores?.ketersediaanBackup ?? 3)),
        kemudahanPengukuran: clampScore(Number(ind.scores?.kemudahanPengukuran ?? 3)),
        kepatuhanRegulasi: clampScore(Number(ind.scores?.kepatuhanRegulasi ?? 3)),
        tujuanStrategis: clampScore(Number(ind.scores?.tujuanStrategis ?? 3)),
        dampakKepuasan: clampScore(Number(ind.scores?.dampakKepuasan ?? 3)),
      },
      targetSla: typeof ind.targetSla === 'string' ? ind.targetSla : '',
      penanggungJawab: typeof ind.penanggungJawab === 'string' ? ind.penanggungJawab : '',
      catatan: typeof ind.catatan === 'string' ? ind.catatan : '',
    }));

    const settings: AppHeaderSettings = {
      companyName: parsed.settings?.companyName || DEFAULT_SETTINGS.companyName,
      hospitalName: parsed.settings?.hospitalName || DEFAULT_SETTINGS.hospitalName,
      unitName: parsed.settings?.unitName || DEFAULT_SETTINGS.unitName,
      year: parsed.settings?.year || DEFAULT_SETTINGS.year,
      matrixTitle: parsed.settings?.matrixTitle || DEFAULT_SETTINGS.matrixTitle,
      subtitle: parsed.settings?.subtitle || DEFAULT_SETTINGS.subtitle,
    };

    return {
      version: 1,
      settings,
      indicators: sanitizedIndicators,
      impProfiles: (parsed.impProfiles && typeof parsed.impProfiles === 'object' ? parsed.impProfiles : {}) as Record<string, ImpProfileData>,
      lastSavedAt: typeof parsed.lastSavedAt === 'string' ? parsed.lastSavedAt : new Date().toISOString(),
    };
  } catch {
    return createDefaultStoredData();
  }
}

export function createDefaultStoredData(): StoredAppData {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    indicators: DEFAULT_INDICATORS.map((item) => ({ ...item, scores: { ...item.scores } })),
    impProfiles: {},
    lastSavedAt: new Date().toISOString(),
  };
}

export function saveStoredData(data: StoredAppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, lastSavedAt: new Date().toISOString() }));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
