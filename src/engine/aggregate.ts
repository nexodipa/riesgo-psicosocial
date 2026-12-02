import {
  DEMOGRAPHIC_FIELDS,
  DemographicKey,
  DIMENSIONS,
  GLOBAL_BAND,
  ITEM_COUNT,
  RiskLevel,
  SUBDIMENSIONS,
} from './instrument';
import { levelFor, RespondentScore, scoreRespondent, validateResponses } from './scoring';

/**
 * Registro de demostración. Los datos demográficos y el texto libre pueden identificar a alguien.
 */
export interface ResponseRecord {
  responses: number[];
  demographics: Partial<Record<DemographicKey, string>>;
  /** Texto libre del apartado "Observaciones y comentarios". Puede identificar a alguien: revisarlo antes de publicarlo. */
  comment?: string;
  /** Fecha de aplicación (AAAA-MM-DD). */
  date?: string;
}

export interface LevelDistribution {
  n: number;
  alto: number;
  medio: number;
  bajo: number;
  pctAlto: number;
  pctMedio: number;
  pctBajo: number;
  meanScore: number;
  /** Nivel de la media. La guía oficial no define cómo agregar varias personas; es un indicador de apoyo. */
  meanLevel: RiskLevel;
}

export interface AggregateRow {
  id: string;
  name: string;
  min: number;
  max: number;
  distribution: LevelDistribution;
}

export interface AggregateResult {
  n: number;
  global: AggregateRow;
  dimensions: AggregateRow[];
  subdimensions: AggregateRow[];
  /** Dimensiones (sin "otros") ordenadas de mayor a menor proporción en riesgo alto, luego medio. */
  priorities: AggregateRow[];
}

/** Mínimo de personas para publicar resultados de un subgrupo. Decisión de diseño propia: la guía oficial no fija un mínimo. */
export const DEFAULT_MIN_GROUP_SIZE = 5;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function distribute(
  scores: Array<{ score: number; level: RiskLevel }>,
  band: { bajo: [number, number]; medio: [number, number]; alto: [number, number] },
): LevelDistribution {
  const n = scores.length;
  const count = { alto: 0, medio: 0, bajo: 0 };
  let total = 0;
  for (const s of scores) {
    count[s.level] += 1;
    total += s.score;
  }
  const mean = n === 0 ? 0 : total / n;
  const pct = (c: number) => (n === 0 ? 0 : round1((c / n) * 100));
  return {
    n,
    ...count,
    pctAlto: pct(count.alto),
    pctMedio: pct(count.medio),
    pctBajo: pct(count.bajo),
    meanScore: round1(mean),
    // La media de enteros dentro del rango siempre cae dentro del rango global; se redondea al entero más cercano para clasificarla.
    meanLevel: n === 0 ? 'medio' : levelFor(Math.round(mean), band),
  };
}

export function aggregate(records: ReadonlyArray<ResponseRecord>): AggregateResult {
  const scored: RespondentScore[] = records.map((r) => scoreRespondent(r.responses));

  const dimensions: AggregateRow[] = DIMENSIONS.map((d, index) => ({
    id: d.id,
    name: d.name,
    min: d.items.length,
    max: d.items.length * 4,
    distribution: distribute(
      scored.map((s) => ({ score: s.dimensions[index].score, level: s.dimensions[index].level })),
      d.band,
    ),
  }));

  const subdimensions: AggregateRow[] = SUBDIMENSIONS.map((sd, index) => ({
    id: sd.id,
    name: sd.name,
    min: sd.items.length,
    max: sd.items.length * 4,
    distribution: distribute(
      scored.map((s) => ({ score: s.subdimensions[index].score, level: s.subdimensions[index].level })),
      sd.band,
    ),
  }));

  const global: AggregateRow = {
    id: 'global',
    name: 'Resultado global',
    min: ITEM_COUNT,
    max: ITEM_COUNT * 4,
    distribution: distribute(
      scored.map((s) => ({ score: s.global.score, level: s.global.level })),
      GLOBAL_BAND,
    ),
  };

  const priorities = dimensions
    .filter((d) => d.id !== 'otros')
    .slice()
    .sort(
      (a, b) =>
        b.distribution.pctAlto - a.distribution.pctAlto ||
        b.distribution.pctMedio - a.distribution.pctMedio ||
        a.distribution.meanScore / a.max - b.distribution.meanScore / b.max,
    );

  return { n: records.length, global, dimensions, subdimensions, priorities };
}

export interface SegmentResult {
  value: string;
  n: number;
  /** null cuando el subgrupo es menor al mínimo y sus resultados se ocultan para proteger el anonimato. */
  result: AggregateResult | null;
}

/**
 * Resultados por categoría de un dato general (área, edad, género...).
 * Los subgrupos con menos personas que `minGroupSize` se suprimen: cruzar varios
 * datos demográficos con grupos pequeños permite reidentificar a una persona.
 */
export function segmentBy(
  records: ReadonlyArray<ResponseRecord>,
  key: DemographicKey,
  minGroupSize: number = DEFAULT_MIN_GROUP_SIZE,
): SegmentResult[] {
  return DEMOGRAPHIC_FIELDS[key].map((value) => {
    const subset = records.filter((r) => r.demographics[key] === value);
    return {
      value,
      n: subset.length,
      result: subset.length >= minGroupSize ? aggregate(subset) : null,
    };
  });
}

/* ------------------------------ CSV ------------------------------ */

const DEMO_KEYS = Object.keys(DEMOGRAPHIC_FIELDS) as DemographicKey[];

export const CSV_HEADER = [
  'fecha',
  ...DEMO_KEYS,
  ...Array.from({ length: ITEM_COUNT }, (_, i) => `i${i + 1}`),
  'comentario',
];

function csvEscape(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function spreadsheetText(value: string): string {
  // Treat control characters and formula markers as text before CSV quoting.
  return /^(?:[\t\r\n]|[\s\uFEFF]*[=+\-@＝＋－＠])/.test(value) ? "'" + value : value;
}

function serializeCsv(records: ReadonlyArray<ResponseRecord>, spreadsheet: boolean): string {
  const rows = records.map((r) =>
    [
      r.date ?? '',
      ...DEMO_KEYS.map((k) => r.demographics[k] ?? ''),
      ...r.responses.map(String),
      r.comment ?? '',
    ]
      .map((value) => csvEscape(spreadsheet ? spreadsheetText(value) : value))
      .join(','),
  );
  return [CSV_HEADER.join(','), ...rows].join('\n');
}

/** Lossless CSV-format backup for import into this application, not a spreadsheet. */
export function toCsv(records: ReadonlyArray<ResponseRecord>): string {
  return serializeCsv(records, false);
}

/** Spreadsheet display export; not for backup or reimport. */
export function toSpreadsheetCsv(records: ReadonlyArray<ResponseRecord>): string {
  return serializeCsv(records, true);
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else current += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      out.push(current);
      current = '';
    } else current += char;
  }
  out.push(current);
  return out;
}

/** Divide el texto en registros respetando saltos de línea dentro de comillas. */
function splitCsvRecords(text: string): string[] {
  const records: string[] = [];
  let current = '';
  let quoted = false;
  for (const char of text.replace(/\r\n/g, '\n')) {
    if (char === '"') quoted = !quoted;
    if (char === '\n' && !quoted) {
      records.push(current);
      current = '';
    } else current += char;
  }
  if (current.length > 0) records.push(current);
  return records.filter((r) => r.trim().length > 0);
}

export interface CsvImportResult {
  records: ResponseRecord[];
  errors: string[];
}

export function fromCsv(text: string): CsvImportResult {
  const lines = splitCsvRecords(text);
  const errors: string[] = [];
  if (lines.length === 0) return { records: [], errors: ['El archivo está vacío'] };

  const header = parseCsvLine(lines[0]).map((h) => h.trim());
  const missing = CSV_HEADER.filter((h) => !header.includes(h));
  if (missing.length > 0) {
    return { records: [], errors: [`Faltan columnas: ${missing.slice(0, 6).join(', ')}${missing.length > 6 ? '…' : ''}`] };
  }
  const col = (name: string) => header.indexOf(name);

  const records: ResponseRecord[] = [];
  lines.slice(1).forEach((line, i) => {
    const cells = parseCsvLine(line);
    const responses = Array.from({ length: ITEM_COUNT }, (_, k) => Number(cells[col(`i${k + 1}`)]));
    const problems = validateResponses(responses);
    if (problems.length > 0) {
      errors.push(`Fila ${i + 2}: ${problems[0]}`);
      return;
    }
    const demographics: Partial<Record<DemographicKey, string>> = {};
    for (const key of DEMO_KEYS) {
      const value = (cells[col(key)] ?? '').trim();
      if (value) demographics[key] = value;
    }
    records.push({
      responses,
      demographics,
      date: (cells[col('fecha')] ?? '').trim() || undefined,
      comment: (cells[col('comentario')] ?? '').trim() || undefined,
    });
  });
  return { records, errors };
}
