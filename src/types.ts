export type ScoreValue = 1 | 2 | 3 | 4 | 5;

export type PriorityKey = 'P1' | 'P2' | 'P3' | 'P4';

export type CriterionKey =
  | 'risikoInfeksi'
  | 'frekuensiPaparan'
  | 'dampakOperasional'
  | 'ketersediaanBackup'
  | 'kemudahanPengukuran'
  | 'kepatuhanRegulasi'
  | 'tujuanStrategis'
  | 'dampakKepuasan';

export interface ScoresMap {
  risikoInfeksi: ScoreValue;
  frekuensiPaparan: ScoreValue;
  dampakOperasional: ScoreValue;
  ketersediaanBackup: ScoreValue;
  kemudahanPengukuran: ScoreValue;
  kepatuhanRegulasi: ScoreValue;
  tujuanStrategis: ScoreValue;
  dampakKepuasan: ScoreValue;
}

export interface GradingIndicator {
  id: string;
  kode: string;
  indikator: string;
  scores: ScoresMap;
  targetSla: string;
  penanggungJawab: string;
  catatan?: string;
}

export interface CriterionDefinition {
  key: CriterionKey;
  label: string;
  shortLabel: string;
  rubric: Record<ScoreValue, string>;
}

export interface PriorityDefinition {
  key: PriorityKey;
  label: string;
  shortLabel: string;
  rangeLabel: string;
  minScore: number;
  maxScore: number;
  action: string;
  bgClass: string;
  textClass: string;
  barColor: string;
  excelBgHex: string;
}

export interface AppHeaderSettings {
  companyName: string;
  hospitalName: string;
  unitName: string;
  year: string;
  matrixTitle: string;
  subtitle: string;
}

export interface ImpProfileData {
  indicatorId: string;
  dasarPemikiran: string;
  dimensiMutu: string;
  tujuan: string;
  definisiOperasional: string;
  numerator: string;
  denominator: string;
  kriteriaInklusi: string;
  kriteriaEksklusi: string;
  frekuensiPengumpulan: string;
  periodeAnalisis: string;
  metodePengumpulan: string;
  sumberData: string;
  instrumen: string;
  rencanaTindakLanjut: string;
  updatedAt: string;
}

export interface StoredAppData {
  version: number;
  settings: AppHeaderSettings;
  indicators: GradingIndicator[];
  impProfiles: Record<string, ImpProfileData>;
  lastSavedAt: string;
}

export type ActiveView = 'matriks' | 'analisis' | 'rubrik' | 'imp';
