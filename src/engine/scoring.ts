import {
  Band,
  DIMENSIONS,
  DimensionId,
  GLOBAL_BAND,
  ITEM_COUNT,
  Likert,
  RiskLevel,
  SUBDIMENSIONS,
  SubdimensionId,
} from './instrument';

export type Responses = ReadonlyArray<number>;

export interface ScoreEntry<T extends string> {
  id: T;
  name: string;
  score: number;
  min: number;
  max: number;
  level: RiskLevel;
}

export interface RespondentScore {
  dimensions: ScoreEntry<DimensionId>[];
  subdimensions: ScoreEntry<SubdimensionId>[];
  global: { score: number; min: number; max: number; level: RiskLevel };
}

export class InvalidResponsesError extends Error {
  constructor(public readonly problems: string[]) {
    super(`Respuestas inválidas: ${problems.join('; ')}`);
    this.name = 'InvalidResponsesError';
  }
}

/**
 * El formulario oficial indica que es obligatorio contestar todos los ítems.
 * Por eso un cuestionario incompleto se rechaza: no se imputan valores.
 */
export function validateResponses(responses: ReadonlyArray<unknown>): string[] {
  const problems: string[] = [];
  if (responses.length !== ITEM_COUNT) {
    problems.push(`se esperaban ${ITEM_COUNT} respuestas y hay ${responses.length}`);
  }
  responses.forEach((value, index) => {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 4) {
      problems.push(`ítem ${index + 1}: valor ${String(value)} fuera de 1 a 4`);
    }
  });
  return problems;
}

/** Clasifica una suma de puntos con los intervalos oficiales. Falla si el valor no cae en ningún intervalo. */
export function levelFor(score: number, band: Band): RiskLevel {
  const within = (range: [number, number]) => score >= range[0] && score <= range[1];
  if (within(band.alto)) return 'alto';
  if (within(band.medio)) return 'medio';
  if (within(band.bajo)) return 'bajo';
  throw new RangeError(`La puntuación ${score} no cae en ningún intervalo oficial`);
}

function sumItems(responses: Responses, items: number[]): number {
  return items.reduce((total, itemNumber) => total + responses[itemNumber - 1], 0);
}

export function scoreRespondent(responses: Responses): RespondentScore {
  const problems = validateResponses(responses);
  if (problems.length > 0) throw new InvalidResponsesError(problems);

  const dimensions = DIMENSIONS.map((d) => {
    const score = sumItems(responses, d.items);
    return {
      id: d.id,
      name: d.name,
      score,
      min: d.items.length,
      max: d.items.length * 4,
      level: levelFor(score, d.band),
    };
  });

  const subdimensions = SUBDIMENSIONS.map((s) => {
    const score = sumItems(responses, s.items);
    return {
      id: s.id,
      name: s.name,
      score,
      min: s.items.length,
      max: s.items.length * 4,
      level: levelFor(score, s.band),
    };
  });

  const globalScore = responses.reduce((total, value) => total + value, 0);
  return {
    dimensions,
    subdimensions,
    global: { score: globalScore, min: ITEM_COUNT, max: ITEM_COUNT * 4, level: levelFor(globalScore, GLOBAL_BAND) },
  };
}

/**
 * Convierte una cadena de dígitos (por ejemplo "4432...") en respuestas.
 * Pensado para transcribir un cuestionario en papel con el teclado numérico.
 * Ignora espacios y separadores; rechaza cualquier dígito fuera de 1 a 4.
 */
export function parseDigitString(input: string): { responses: Likert[]; invalid: string[] } {
  const cleaned = input.replace(/[\s,;.\-_/]/g, '');
  const responses: Likert[] = [];
  const invalid: string[] = [];
  for (const char of cleaned) {
    if (char >= '1' && char <= '4') responses.push(Number(char) as Likert);
    else invalid.push(char);
  }
  return { responses, invalid };
}
