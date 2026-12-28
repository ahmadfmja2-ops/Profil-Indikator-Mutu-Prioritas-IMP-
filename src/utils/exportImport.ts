import * as XLSX from 'xlsx';
import {
  CRITERIA_LIST,
  GUIDE_STEPS,
  PRIORITY_LIST,
  calculateTotalScore,
  clampScore,
  getPriorityDefinition,
} from '../data/gradingData';
import { AppHeaderSettings, GradingIndicator, ImpProfileData, StoredAppData } from '../types';

function sanitizeFilename(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48) || 'matriks_grading_cs';
}

export function exportToExcel(
  indicators: GradingIndicator[],
  settings: AppHeaderSettings
): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Matriks Grading CS
  const headerRow = [
    'Kode',
    'Indikator / Area Layanan Cleaning Service',
    ...CRITERIA_LIST.map((c) => c.label),
    'Total Skor',
    'Kategori Prioritas',
    'Target / SLA Acuan',
    'Penanggung Jawab',
    'Catatan',
  ];

  const dataRows = indicators.map((ind) => {
    const total = calculateTotalScore(ind.scores);
    const priority = getPriorityDefinition(total);
    return [
      ind.kode,
      ind.indikator,
      ...CRITERIA_LIST.map((c) => ind.scores[c.key]),
      total,
      priority.label,
      ind.targetSla,
      ind.penanggungJawab,
      ind.catatan || '',
    ];
  });

  const count = indicators.length || 1;
  const avgCriteria = CRITERIA_LIST.map((c) => {
    const sum = indicators.reduce((acc, ind) => acc + ind.scores[c.key], 0);
    return Number((sum / count).toFixed(1));
  });
  const avgTotal = Number(
    (indicators.reduce((acc, ind) => acc + calculateTotalScore(ind.scores), 0) / count).toFixed(1)
  );

  const avgRow = [
    'RATA-RATA',
    'Rata-rata skor seluruh indikator Cleaning Service',
    ...avgCriteria,
    avgTotal,
    '',
    '',
    '',
    '',
  ];

  const counts = PRIORITY_LIST.map((p) =>
    indicators.filter((ind) => getPriorityDefinition(calculateTotalScore(ind.scores)).key === p.key).length
  );

  const sheet1Data = [
    [settings.matrixTitle],
    [settings.subtitle],
    [`${settings.hospitalName} • ${settings.unitName} • Tahun ${settings.year}`],
    [],
    headerRow,
    ...dataRows,
    avgRow,
    [],
    ['ACUAN SKORING & KATEGORI PRIORITAS', '', '', '', '', '', '', 'RINGKASAN PRIORITAS'],
    ['Rentang Skor', 'Kategori Prioritas', 'Tindak Lanjut Manajemen Mutu', '', '', '', '', 'Kategori', 'Jumlah'],
    ...PRIORITY_LIST.map((p, idx) => [
      p.rangeLabel,
      p.label,
      p.action,
      '',
      '',
      '',
      '',
      p.label,
      counts[idx],
    ]),
  ];

  const ws1 = XLSX.utils.aoa_to_sheet(sheet1Data);
  ws1['!cols'] = [
    { wch: 11 },
    { wch: 46 },
    ...CRITERIA_LIST.map(() => ({ wch: 16 })),
    { wch: 11 },
    { wch: 22 },
    { wch: 24 },
    { wch: 18 },
    { wch: 24 },
  ];
  ws1['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 14 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 14 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 14 } },
  ];
  XLSX.utils.book_append_sheet(wb, ws1, 'Matriks Grading CS');

  // Sheet 2: Rubrik Kriteria
  const sheet2Data = [
    [`RUBRIK PENILAIAN KRITERIA (SKALA 1–5) — CLEANING SERVICE RS (${settings.year})`],
    [],
    ['Kriteria', 'Skor 1 (Sangat Rendah)', 'Skor 2 (Rendah)', 'Skor 3 (Sedang)', 'Skor 4 (Tinggi)', 'Skor 5 (Sangat Tinggi)'],
    ...CRITERIA_LIST.map((c) => [c.label, c.rubric[1], c.rubric[2], c.rubric[3], c.rubric[4], c.rubric[5]]),
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(sheet2Data);
  ws2['!cols'] = [{ wch: 30 }, { wch: 26 }, { wch: 26 }, { wch: 26 }, { wch: 30 }, { wch: 34 }];
  ws2['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Rubrik Kriteria');

  // Sheet 3: Petunjuk & Ringkasan
  const sheet3Data = [
    [`PETUNJUK SKALA PENILAIAN — MATRIKS GRADING CLEANING SERVICE RS (${settings.year})`],
    ['Panduan resmi pengisian skala 1–5 (8 kriteria, skor maks 40), klasifikasi prioritas, & tata cara audit mutu'],
    [],
    ['KATEGORI PRIORITAS, JUMLAH INDIKATOR (LIVE) & TINDAK LANJUT'],
    ['Rentang Skor', 'Kategori Prioritas', 'Jumlah Indikator', 'Tindak Lanjut Manajemen Mutu'],
    ...PRIORITY_LIST.map((p, idx) => [p.rangeLabel, p.label, counts[idx], p.action]),
    ['TOTAL', 'Total Indikator Dinilai', indicators.length, 'Sinkron otomatis dengan sheet Matriks Grading CS'],
    [],
    ['CARA MENGISI & KONSENSUS'],
    ...GUIDE_STEPS.map((step, i) => [`${i + 1}. ${step}`]),
  ];
  const ws3 = XLSX.utils.aoa_to_sheet(sheet3Data);
  ws3['!cols'] = [{ wch: 16 }, { wch: 26 }, { wch: 18 }, { wch: 64 }];
  ws3['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } },
  ];
  XLSX.utils.book_append_sheet(wb, ws3, 'Petunjuk & Ringkasan');

  const filename = `${sanitizeFilename(settings.hospitalName)}_matriks_grading_cs_${settings.year}.xlsx`;
  XLSX.writeFile(wb, filename);
}

export function exportToCsv(
  indicators: GradingIndicator[],
  settings: AppHeaderSettings
): void {
  const headers = [
    'Kode',
    'Indikator / Area Layanan Cleaning Service',
    ...CRITERIA_LIST.map((c) => c.label),
    'Total Skor',
    'Kategori Prioritas',
    'Target / SLA Acuan',
    'Penanggung Jawab',
    'Catatan',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = indicators.map((ind) => {
    const total = calculateTotalScore(ind.scores);
    const priority = getPriorityDefinition(total);
    return [
      ind.kode,
      ind.indikator,
      ...CRITERIA_LIST.map((c) => ind.scores[c.key]),
      total,
      priority.label,
      ind.targetSla,
      ind.penanggungJawab,
      ind.catatan || '',
    ].map(escapeCsv).join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sanitizeFilename(settings.hospitalName)}_matriks_grading_cs_${settings.year}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportToJson(data: StoredAppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sanitizeFilename(data.settings.hospitalName)}_backup_grading_cs_${data.settings.year}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importFromFile(
  file: File
): Promise<{
  indicators: GradingIndicator[];
  settings?: Partial<AppHeaderSettings>;
  impProfiles?: Record<string, ImpProfileData>;
}> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  if (ext === 'json') {
    const text = await file.text();
    const parsed = JSON.parse(text) as Partial<StoredAppData>;
    if (!parsed || !Array.isArray(parsed.indicators) || parsed.indicators.length === 0) {
      throw new Error('Format file JSON tidak berisi daftar indikator yang valid.');
    }
    const indicators: GradingIndicator[] = parsed.indicators.map((ind, idx) => ({
      id: ind.id || `imp-${Date.now()}-${idx}`,
      kode: String(ind.kode || `CS-${String(idx + 1).padStart(3, '0')}`),
      indikator: String(ind.indikator || 'Indikator impor'),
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
      targetSla: String(ind.targetSla || ''),
      penanggungJawab: String(ind.penanggungJawab || ''),
      catatan: String(ind.catatan || ''),
    }));
    return {
      indicators,
      settings: parsed.settings,
      impProfiles: parsed.impProfiles,
    };
  }

  // Excel (.xlsx/.xls) or CSV
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheetName =
    wb.SheetNames.find((n) => n.toLowerCase().includes('matriks')) || wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<(string | number)[]>(ws, { header: 1, defval: '' });

  // Find header row containing "Kode"
  let headerIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 20); i++) {
    const firstCell = String(rows[i]?.[0] || '').trim().toLowerCase();
    if (firstCell === 'kode') {
      headerIdx = i;
      break;
    }
  }

  if (headerIdx === -1) {
    throw new Error('Header kolom "Kode" tidak ditemukan pada file spreadsheet.');
  }

  const parsedIndicators: GradingIndicator[] = [];
  for (let r = headerIdx + 1; r < rows.length; r++) {
    const row = rows[r];
    if (!row || !row[0]) continue;
    const kode = String(row[0]).trim();
    if (!kode || kode.toUpperCase().startsWith('RATA-RATA') || kode.toUpperCase().startsWith('ACUAN')) {
      break;
    }
    const indikator = String(row[1] || '').trim();
    if (!indikator) continue;

    parsedIndicators.push({
      id: `imp-${Date.now()}-${r}`,
      kode,
      indikator,
      scores: {
        risikoInfeksi: clampScore(Number(row[2] || 3)),
        frekuensiPaparan: clampScore(Number(row[3] || 3)),
        dampakOperasional: clampScore(Number(row[4] || 3)),
        ketersediaanBackup: clampScore(Number(row[5] || 3)),
        kemudahanPengukuran: clampScore(Number(row[6] || 3)),
        kepatuhanRegulasi: clampScore(Number(row[7] || 3)),
        tujuanStrategis: clampScore(Number(row[8] || 3)),
        dampakKepuasan: clampScore(Number(row[9] || 3)),
      },
      targetSla: String(row[12] || ''),
      penanggungJawab: String(row[13] || ''),
      catatan: String(row[14] || ''),
    });
  }

  if (parsedIndicators.length === 0) {
    throw new Error('Tidak ada baris data indikator yang valid di dalam file.');
  }

  return { indicators: parsedIndicators };
}
