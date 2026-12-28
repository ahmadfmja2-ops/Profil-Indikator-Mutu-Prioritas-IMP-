import {
  AppHeaderSettings,
  CriterionDefinition,
  GradingIndicator,
  ImpProfileData,
  PriorityDefinition,
  PriorityKey,
  ScoreValue,
  ScoresMap,
} from '../types';

export const CRITERIA_LIST: CriterionDefinition[] = [
  {
    key: 'risikoInfeksi',
    label: 'Risiko Infeksi & Keselamatan (PPI)',
    shortLabel: 'Risiko Infeksi (PPI)',
    rubric: {
      1: 'Nyaris tanpa risiko infeksi',
      2: 'Risiko rendah',
      3: 'Risiko sedang / lokal',
      4: 'Risiko tinggi (area rawat/penunjang)',
      5: 'Risiko sangat tinggi (isolasi, OK, ICU, biohazard)',
    },
  },
  {
    key: 'frekuensiPaparan',
    label: 'Frekuensi Paparan / Tugas',
    shortLabel: 'Frekuensi Paparan',
    rubric: {
      1: 'Jarang / insidental',
      2: 'Bulanan',
      3: 'Mingguan',
      4: 'Harian',
      5: 'Tiap shift / kontinyu',
    },
  },
  {
    key: 'dampakOperasional',
    label: 'Dampak Operasional RS',
    shortLabel: 'Dampak Operasional',
    rubric: {
      1: 'Tidak mengganggu alur',
      2: 'Gangguan minor',
      3: 'Menghambat 1 unit',
      4: 'Menghambat beberapa unit',
      5: 'Menghentikan layanan kritis / tutup ruang',
    },
  },
  {
    key: 'ketersediaanBackup',
    label: 'Ketersediaan Backup / Cepat Tanggap',
    shortLabel: 'Backup / Tanggap',
    rubric: {
      1: 'Sangat mudah dialihkan',
      2: 'Mudah dialihkan',
      3: 'Cukup terbatas',
      4: 'Sulit / butuh backup khusus',
      5: 'Tidak ada backup / sangat kritis',
    },
  },
  {
    key: 'kemudahanPengukuran',
    label: 'Kemudahan Pengukuran',
    shortLabel: 'Kemudahan Ukur',
    rubric: {
      1: 'Sulit & subjektif',
      2: 'Perlu audit khusus',
      3: 'Cukup terukur',
      4: 'Mudah dengan checklist',
      5: 'Sangat objektif & real-time',
    },
  },
  {
    key: 'kepatuhanRegulasi',
    label: 'Kepatuhan Regulasi / Akreditasi',
    shortLabel: 'Kepatuhan Regulasi',
    rubric: {
      1: 'Opsional internal',
      2: 'Anjuran mutu',
      3: 'Standar unit',
      4: 'Persyaratan standar RS',
      5: 'Wajib PPI / Kemenkes / akreditasi',
    },
  },
  {
    key: 'tujuanStrategis',
    label: 'Tujuan Strategis',
    shortLabel: 'Tujuan Strategis',
    rubric: {
      1: 'Dampak rendah',
      2: 'Pendukung',
      3: 'Cukup relevan',
      4: 'Relevan program tahunan',
      5: 'Prioritas utama manajemen',
    },
  },
  {
    key: 'dampakKepuasan',
    label: 'Dampak Kepuasan & Citra',
    shortLabel: 'Kepuasan & Citra',
    rubric: {
      1: 'Tidak terlihat pasien',
      2: 'Dampak kecil',
      3: 'Terasa sebagian pasien',
      4: 'Sangat memengaruhi kepuasan',
      5: 'Langsung menentukan kepercayaan publik',
    },
  },
];

export const SCORE_LEVEL_LABELS: Record<ScoreValue, string> = {
  1: 'Sangat Rendah',
  2: 'Rendah',
  3: 'Sedang',
  4: 'Tinggi',
  5: 'Sangat Tinggi',
};

export const PRIORITY_LIST: PriorityDefinition[] = [
  {
    key: 'P1',
    label: 'Prioritas Utama (P1)',
    shortLabel: 'P1 · Utama',
    rangeLabel: '34 – 40',
    minScore: 34,
    maxScore: 40,
    action: 'Wajib jadi IMP/KPI utama, audit harian/tiap shift, SPO ketat & review bulanan direksi.',
    bgClass: 'bg-[#FBEAEA]',
    textClass: 'text-[#8B1E24]',
    barColor: '#C0392B',
    excelBgHex: 'FBEAEA',
  },
  {
    key: 'P2',
    label: 'Tinggi (P2)',
    shortLabel: 'P2 · Tinggi',
    rangeLabel: '28 – 33',
    minScore: 28,
    maxScore: 33,
    action: 'Monitoring mingguan, checklist ketat, evaluasi SLA & pelatihan berkala petugas.',
    bgClass: 'bg-[#FDF4D8]',
    textClass: 'text-[#7A4F01]',
    barColor: '#D9822B',
    excelBgHex: 'FDF4D8',
  },
  {
    key: 'P3',
    label: 'Sedang (P3)',
    shortLabel: 'P3 · Sedang',
    rangeLabel: '20 – 27',
    minScore: 20,
    maxScore: 27,
    action: 'Inspeksi berkala / sampling bulanan & perbaikan alur kerja.',
    bgClass: 'bg-[#E3F5E9]',
    textClass: 'text-[#14532D]',
    barColor: '#1F7A4C',
    excelBgHex: 'E3F5E9',
  },
  {
    key: 'P4',
    label: 'Rendah (P4)',
    shortLabel: 'P4 · Rendah',
    rangeLabel: '< 20',
    minScore: 0,
    maxScore: 19,
    action: 'Pemantauan rutin standar & evaluasi ulang bila ada insiden.',
    bgClass: 'bg-[#EDF1F5]',
    textClass: 'text-[#334155]',
    barColor: '#64748B',
    excelBgHex: 'EDF1F5',
  },
];

export const COMPANY_LOGO_SRC = '/assets/aistudio/Logo_Profil_a02107cf.png';

export const DEFAULT_SETTINGS: AppHeaderSettings = {
  companyName: 'PT. Magali Jaya Abadi',
  hospitalName: 'Rumah Sakit Umum',
  unitName: 'Unit Cleaning Service & PPI/Kesling',
  year: '2027',
  matrixTitle: 'MATRIKS GRADING PRIORITAS MUTU — CLEANING SERVICE RUMAH SAKIT (2027)',
  subtitle: 'Penilaian 8 kriteria (skala 1–5, skor maks 40) • Acuan prioritas IMP/KPI unit Cleaning Service & PPI/Kesling',
};

export const DEFAULT_INDICATORS: GradingIndicator[] = [
  {
    id: 'ind-cs-001',
    kode: 'CS-001',
    indikator: 'Pembersihan & disinfeksi terminal ruang isolasi / infeksius',
    scores: {
      risikoInfeksi: 5,
      frekuensiPaparan: 4,
      dampakOperasional: 5,
      ketersediaanBackup: 4,
      kemudahanPengukuran: 5,
      kepatuhanRegulasi: 5,
      tujuanStrategis: 5,
      dampakKepuasan: 5,
    },
    targetSla: '≥ 98% / sesuai SPO PPI',
    penanggungJawab: 'CS & IPCN',
    catatan: '',
  },
  {
    id: 'ind-cs-002',
    kode: 'CS-002',
    indikator: 'Kebersihan & sanitasi area kritis (OK, ICU, IGD, Hemodialisa)',
    scores: {
      risikoInfeksi: 5,
      frekuensiPaparan: 5,
      dampakOperasional: 5,
      ketersediaanBackup: 4,
      kemudahanPengukuran: 5,
      kepatuhanRegulasi: 5,
      tujuanStrategis: 5,
      dampakKepuasan: 4,
    },
    targetSla: '≥ 98% / shift',
    penanggungJawab: 'Koordinator CS',
    catatan: '',
  },
  {
    id: 'ind-cs-003',
    kode: 'CS-003',
    indikator: 'Response time pembersihan tumpahan cairan tubuh / biohazard',
    scores: {
      risikoInfeksi: 5,
      frekuensiPaparan: 4,
      dampakOperasional: 4,
      ketersediaanBackup: 4,
      kemudahanPengukuran: 4,
      kepatuhanRegulasi: 5,
      tujuanStrategis: 4,
      dampakKepuasan: 4,
    },
    targetSla: '< 15 menit',
    penanggungJawab: 'CS & Kesling',
    catatan: '',
  },
  {
    id: 'ind-cs-004',
    kode: 'CS-004',
    indikator: 'Ketepatan turnaround time (TAT) pembersihan kamar rawat inap antar pasien',
    scores: {
      risikoInfeksi: 3,
      frekuensiPaparan: 5,
      dampakOperasional: 5,
      ketersediaanBackup: 4,
      kemudahanPengukuran: 5,
      kepatuhanRegulasi: 4,
      tujuanStrategis: 5,
      dampakKepuasan: 5,
    },
    targetSla: '≤ 30–45 menit',
    penanggungJawab: 'Supervisor CS',
    catatan: '',
  },
  {
    id: 'ind-cs-005',
    kode: 'CS-005',
    indikator: 'Kebersihan & ketersediaan sabun/tisu/sanitasi toilet pasien & publik',
    scores: {
      risikoInfeksi: 4,
      frekuensiPaparan: 5,
      dampakOperasional: 4,
      ketersediaanBackup: 4,
      kemudahanPengukuran: 5,
      kepatuhanRegulasi: 4,
      tujuanStrategis: 4,
      dampakKepuasan: 5,
    },
    targetSla: '≥ 95% cek harian',
    penanggungJawab: 'Petugas Shift CS',
    catatan: '',
  },
  {
    id: 'ind-cs-006',
    kode: 'CS-006',
    indikator: 'Pemilahan & pengangkutan limbah medis/non-medis tepat waktu',
    scores: {
      risikoInfeksi: 5,
      frekuensiPaparan: 5,
      dampakOperasional: 4,
      ketersediaanBackup: 4,
      kemudahanPengukuran: 5,
      kepatuhanRegulasi: 5,
      tujuanStrategis: 4,
      dampakKepuasan: 3,
    },
    targetSla: '100% sesuai jadwal',
    penanggungJawab: 'CS & Kesling',
    catatan: '',
  },
  {
    id: 'ind-cs-007',
    kode: 'CS-007',
    indikator: 'Kebersihan area high-touch surface (pegangan pintu, lift, nurse station)',
    scores: {
      risikoInfeksi: 4,
      frekuensiPaparan: 5,
      dampakOperasional: 4,
      ketersediaanBackup: 4,
      kemudahanPengukuran: 4,
      kepatuhanRegulasi: 4,
      tujuanStrategis: 4,
      dampakKepuasan: 4,
    },
    targetSla: '≥ 95% / 2 jam',
    penanggungJawab: 'Petugas Shift CS',
    catatan: '',
  },
  {
    id: 'ind-cs-008',
    kode: 'CS-008',
    indikator: 'Kebersihan area publik, lobby, koridor, taman & halaman RS',
    scores: {
      risikoInfeksi: 2,
      frekuensiPaparan: 4,
      dampakOperasional: 3,
      ketersediaanBackup: 4,
      kemudahanPengukuran: 5,
      kepatuhanRegulasi: 3,
      tujuanStrategis: 3,
      dampakKepuasan: 4,
    },
    targetSla: '≥ 90% inspeksi',
    penanggungJawab: 'Koordinator CS',
    catatan: '',
  },
  {
    id: 'ind-cs-009',
    kode: 'CS-009',
    indikator: 'Kepatuhan APD, pengenceran desinfektan & maintenance alat CS',
    scores: {
      risikoInfeksi: 4,
      frekuensiPaparan: 4,
      dampakOperasional: 3,
      ketersediaanBackup: 4,
      kemudahanPengukuran: 4,
      kepatuhanRegulasi: 5,
      tujuanStrategis: 4,
      dampakKepuasan: 3,
    },
    targetSla: '≥ 95% audit',
    penanggungJawab: 'GA / Vendor CS',
    catatan: '',
  },
  {
    id: 'ind-cs-010',
    kode: 'CS-010',
    indikator: 'Kelengkapan logbook checklist harian & pelaporan temuan',
    scores: {
      risikoInfeksi: 2,
      frekuensiPaparan: 4,
      dampakOperasional: 3,
      ketersediaanBackup: 5,
      kemudahanPengukuran: 5,
      kepatuhanRegulasi: 4,
      tujuanStrategis: 3,
      dampakKepuasan: 3,
    },
    targetSla: '100% lengkap',
    penanggungJawab: 'Admin CS / GA',
    catatan: '',
  },
];

export const GUIDE_STEPS = [
  'Pilih angka bulat 1–5 pada setiap kolom skor kriteria di tabel Matriks Grading (tervalidasi 1–5 secara otomatis).',
  'Lakukan penilaian konsensus bersama Koordinator CS/GA, IPCN (PPI), dan Kesling agar bobot risiko infeksi dan regulasi objektif.',
  'Kolom Total Skor dan Kategori Prioritas akan otomatis ter-update secara langsung saat angka diubah.',
  'Prioritaskan indikator P1 (34–40) untuk dibuatkan Profil IMP, formulir checklist harian, dan Raw Data / Run Chart.',
];

export const MANUAL_INPUT_STEPS = [
  {
    title: '1. Edit Langsung di Tabel Matriks',
    desc: 'Klik angka pada kolom 8 kriteria untuk mengganti skor (1–5) melalui dropdown, atau klik langsung teks Target / SLA dan Penanggung Jawab untuk mengubahnya seketika.',
  },
  {
    title: '2. Tambah Baris Manual Cepat',
    desc: 'Klik tombol "+ Input Manual" di bawah tabel untuk langsung mengetik Kode, Indikator, 8 skor (1–5), Target / SLA, dan PJ lalu tekan Enter atau klik Simpan.',
  },
  {
    title: '3. Tambah / Edit dengan Panduan Rubrik',
    desc: 'Gunakan tombol "Tambah Indikator" di toolbar atau ikon pensil pada tiap baris untuk mengisi data lengkap sambil membaca deskripsi skala 1–5 di tiap kriteria.',
  },
  {
    title: '4. Import Massal Excel / CSV / Backup',
    desc: 'Jika sudah punya file spreadsheet, klik "Import" untuk memuat file .xlsx, .csv, atau backup .json. Semua perubahan tersimpan otomatis di perangkat ini.',
  },
];

export function calculateTotalScore(scores: ScoresMap): number {
  return (
    scores.risikoInfeksi +
    scores.frekuensiPaparan +
    scores.dampakOperasional +
    scores.ketersediaanBackup +
    scores.kemudahanPengukuran +
    scores.kepatuhanRegulasi +
    scores.tujuanStrategis +
    scores.dampakKepuasan
  );
}

export function getPriorityDefinition(totalScore: number): PriorityDefinition {
  if (totalScore >= 34) return PRIORITY_LIST[0];
  if (totalScore >= 28) return PRIORITY_LIST[1];
  if (totalScore >= 20) return PRIORITY_LIST[2];
  return PRIORITY_LIST[3];
}

export function getPriorityByKey(key: PriorityKey): PriorityDefinition {
  return PRIORITY_LIST.find((p) => p.key === key) || PRIORITY_LIST[3];
}

export function formatIndonesianDecimal(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return '0,0';
  return value.toFixed(digits).replace('.', ',');
}

export function clampScore(value: number): ScoreValue {
  const rounded = Math.round(value);
  if (rounded <= 1) return 1;
  if (rounded >= 5) return 5;
  return rounded as ScoreValue;
}

export function generateNextCode(existing: GradingIndicator[]): string {
  let maxNum = 0;
  for (const item of existing) {
    const match = item.kode.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `CS-${String(maxNum + 1).padStart(3, '0')}`;
}

export function createDefaultImpProfile(indicator: GradingIndicator): ImpProfileData {
  return {
    indicatorId: indicator.id,
    dasarPemikiran: `Berdasarkan hasil Matriks Grading Prioritas Mutu dengan total skor ${calculateTotalScore(indicator.scores)}/40 (${getPriorityDefinition(calculateTotalScore(indicator.scores)).label}), indikator ini memiliki risiko PPI, dampak operasional, dan relevansi akreditasi yang tinggi.`,
    dimensiMutu: 'Keselamatan pasien, efektivitas, dan ketepatan waktu layanan',
    tujuan: `Memastikan kepatuhan dan mutu pelaksanaan "${indicator.indikator}" sesuai standar PPI/Kesling dan target ${indicator.targetSla}.`,
    definisiOperasional: `Persentase atau ketepatan pelaksanaan "${indicator.indikator}" yang memenuhi seluruh item checklist SPO di unit terkait.`,
    numerator: 'Jumlah pelaksanaan/audit yang memenuhi seluruh standar SPO & target SLA.',
    denominator: 'Total seluruh siklus/audit yang dilakukan pada periode berjalan.',
    kriteriaInklusi: 'Seluruh unit pelayanan yang masuk cakupan jadwal inspeksi Cleaning Service.',
    kriteriaEksklusi: 'Area yang sedang ditutup sementara untuk renovasi/perbaikan fasilitas.',
    frekuensiPengumpulan: 'Harian / tiap shift',
    periodeAnalisis: 'Bulanan dan triwulanan (review Komite Mutu & Direksi)',
    metodePengumpulan: 'Observasi langsung dan audit checklist (retrospektif/konkuren)',
    sumberData: 'Logbook checklist harian CS, laporan audit IPCN/PPI, dan tiket respons Kesling',
    instrumen: 'Formulir checklist inspeksi mutu Cleaning Service & aplikasi pencatatan internal',
    rencanaTindakLanjut: 'Evaluasi root cause untuk capaian di bawah target, re-training petugas shift, serta penyesuaian jadwal & ketersediaan bahan desinfektan.',
    updatedAt: new Date().toISOString(),
  };
}
