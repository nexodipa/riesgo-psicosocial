import { describe, expect, it } from 'vitest';
import {
  Band,
  DIMENSIONS,
  GLOBAL_BAND,
  ITEMS,
  ITEM_COUNT,
  SUBDIMENSIONS,
} from './instrument';
import {
  InvalidResponsesError,
  levelFor,
  parseDigitString,
  scoreRespondent,
  validateResponses,
} from './scoring';
import { aggregate, fromCsv, ResponseRecord, segmentBy, toCsv, toSpreadsheetCsv } from './aggregate';

const all = (value: number) => Array.from({ length: ITEM_COUNT }, () => value);

/** Respuestas con una suma total exacta: reparte puntos empezando por los primeros ítems. */
function withTotal(total: number): number[] {
  const responses = all(1);
  let remaining = total - ITEM_COUNT;
  for (let i = 0; i < ITEM_COUNT && remaining > 0; i += 1) {
    const add = Math.min(3, remaining);
    responses[i] += add;
    remaining -= add;
  }
  return responses;
}

describe('estructura del instrumento', () => {
  it('tiene 58 ítems', () => {
    expect(ITEMS).toHaveLength(58);
    ITEMS.forEach((text) => expect(text.trim().length).toBeGreaterThan(10));
  });

  it('las 8 dimensiones cubren los ítems 1 a 58 sin solaparse', () => {
    expect(DIMENSIONS).toHaveLength(8);
    const covered = DIMENSIONS.flatMap((d) => d.items).sort((a, b) => a - b);
    expect(covered).toEqual(Array.from({ length: 58 }, (_, i) => i + 1));
  });

  it('las 8 subdimensiones cubren exactamente los ítems 35 a 58', () => {
    expect(SUBDIMENSIONS).toHaveLength(8);
    const covered = SUBDIMENSIONS.flatMap((s) => s.items).sort((a, b) => a - b);
    expect(covered).toEqual(Array.from({ length: 24 }, (_, i) => i + 35));
  });

  it('conteos por dimensión según la Tabla 2 de la guía', () => {
    const counts = Object.fromEntries(DIMENSIONS.map((d) => [d.id, d.items.length]));
    expect(counts).toEqual({
      carga_ritmo: 4,
      desarrollo_competencias: 4,
      liderazgo: 6,
      margen_accion: 4,
      organizacion: 6,
      recuperacion: 5,
      soporte_apoyo: 5,
      otros: 24,
    });
  });
});

describe('intervalos oficiales', () => {
  const bandsAreContiguous = (band: Band, min: number, max: number) => {
    expect(band.alto[0]).toBe(min);
    expect(band.alto[1] + 1).toBe(band.medio[0]);
    expect(band.medio[1] + 1).toBe(band.bajo[0]);
    expect(band.bajo[1]).toBe(max);
  };

  it('cada banda cubre todo el rango posible sin huecos ni solapes', () => {
    DIMENSIONS.forEach((d) => bandsAreContiguous(d.band, d.items.length, d.items.length * 4));
    SUBDIMENSIONS.forEach((s) => bandsAreContiguous(s.band, s.items.length, s.items.length * 4));
    bandsAreContiguous(GLOBAL_BAND, 58, 232);
  });

  it('cada puntaje posible se clasifica en un único nivel', () => {
    for (const d of DIMENSIONS) {
      for (let s = d.items.length; s <= d.items.length * 4; s += 1) {
        expect(['alto', 'medio', 'bajo']).toContain(levelFor(s, d.band));
      }
    }
  });

  it('valores límite de la Tabla 4 (global)', () => {
    expect(scoreRespondent(withTotal(116)).global.level).toBe('alto');
    expect(scoreRespondent(withTotal(117)).global.level).toBe('medio');
    expect(scoreRespondent(withTotal(174)).global.level).toBe('medio');
    expect(scoreRespondent(withTotal(175)).global.level).toBe('bajo');
  });

  it('valores límite de la Tabla 3 (carga y ritmo, 4 a 16)', () => {
    expect(levelFor(7, DIMENSIONS[0].band)).toBe('alto');
    expect(levelFor(8, DIMENSIONS[0].band)).toBe('medio');
    expect(levelFor(12, DIMENSIONS[0].band)).toBe('medio');
    expect(levelFor(13, DIMENSIONS[0].band)).toBe('bajo');
  });

  it('fuera de rango lanza error', () => {
    expect(() => levelFor(3, DIMENSIONS[0].band)).toThrow(RangeError);
    expect(() => levelFor(17, DIMENSIONS[0].band)).toThrow(RangeError);
  });
});

describe('puntuación individual', () => {
  it('todo 4 da el máximo y riesgo bajo en todo', () => {
    const r = scoreRespondent(all(4));
    expect(r.global).toMatchObject({ score: 232, level: 'bajo' });
    r.dimensions.forEach((d) => {
      expect(d.score).toBe(d.max);
      expect(d.level).toBe('bajo');
    });
    r.subdimensions.forEach((s) => expect(s.level).toBe('bajo'));
  });

  it('todo 1 da el mínimo y riesgo alto en todo', () => {
    const r = scoreRespondent(all(1));
    expect(r.global).toMatchObject({ score: 58, level: 'alto' });
    r.dimensions.forEach((d) => expect(d.level).toBe('alto'));
    r.subdimensions.forEach((s) => expect(s.level).toBe('alto'));
  });

  it('la suma global coincide con la suma de las 8 dimensiones', () => {
    const responses = Array.from({ length: 58 }, (_, i) => ((i * 7) % 4) + 1);
    const r = scoreRespondent(responses);
    expect(r.dimensions.reduce((t, d) => t + d.score, 0)).toBe(r.global.score);
  });

  it('las subdimensiones suman la dimensión "otros"', () => {
    const responses = Array.from({ length: 58 }, (_, i) => ((i * 5) % 4) + 1);
    const r = scoreRespondent(responses);
    const otros = r.dimensions.find((d) => d.id === 'otros')!;
    expect(r.subdimensions.reduce((t, s) => t + s.score, 0)).toBe(otros.score);
  });

  it('rechaza cuestionarios incompletos o con valores fuera de 1 a 4', () => {
    expect(() => scoreRespondent(all(4).slice(0, 57))).toThrow(InvalidResponsesError);
    expect(() => scoreRespondent([...all(3).slice(0, 57), 5])).toThrow(InvalidResponsesError);
    expect(() => scoreRespondent([...all(3).slice(0, 57), 0])).toThrow(InvalidResponsesError);
    expect(validateResponses([...all(2).slice(0, 57), 2.5])).not.toHaveLength(0);
  });
});

describe('captura rápida por teclado', () => {
  it('interpreta una cadena de dígitos e ignora separadores', () => {
    const { responses, invalid } = parseDigitString('4321 4321-12');
    expect(responses).toEqual([4, 3, 2, 1, 4, 3, 2, 1, 1, 2]);
    expect(invalid).toEqual([]);
  });

  it('reporta dígitos fuera de la escala', () => {
    const { responses, invalid } = parseDigitString('4350a1');
    expect(responses).toEqual([4, 3, 1]);
    expect(invalid).toEqual(['5', '0', 'a']);
  });
});

function record(responses: number[], demographics: ResponseRecord['demographics'] = {}): ResponseRecord {
  return { responses, demographics };
}

describe('agregación', () => {
  const cohort = [record(all(4)), record(all(1)), record(all(3)), record(all(2))];

  it('distribución por nivel en el resultado global', () => {
    const result = aggregate(cohort);
    expect(result.n).toBe(4);
    // all(3): 174 medio; all(2): 116 alto
    expect(result.global.distribution).toMatchObject({ alto: 2, medio: 1, bajo: 1, pctAlto: 50, pctMedio: 25, pctBajo: 25 });
    expect(result.global.distribution.meanScore).toBe(145);
  });

  it('las prioridades excluyen "otros" y ordenan por proporción en riesgo alto', () => {
    const records = [
      ...Array.from({ length: 4 }, () => record(all(4))),
      // Solo liderazgo (ítems 9 a 14) en riesgo alto
      ...Array.from({ length: 4 }, () => {
        const r = all(4);
        for (let i = 9; i <= 14; i += 1) r[i - 1] = 1;
        return record(r);
      }),
    ];
    const result = aggregate(records);
    expect(result.priorities.map((p) => p.id)).not.toContain('otros');
    expect(result.priorities[0].id).toBe('liderazgo');
    expect(result.priorities[0].distribution.pctAlto).toBe(50);
  });

  it('suprime subgrupos menores al mínimo para proteger el anonimato', () => {
    const records = [
      ...Array.from({ length: 6 }, () => record(all(3), { genero: 'Masculino' })),
      ...Array.from({ length: 2 }, () => record(all(3), { genero: 'Femenino' })),
    ];
    const seg = segmentBy(records, 'genero');
    expect(seg.find((s) => s.value === 'Masculino')!.result).not.toBeNull();
    const femenino = seg.find((s) => s.value === 'Femenino')!;
    expect(femenino.n).toBe(2);
    expect(femenino.result).toBeNull();
  });

  it('un grupo vacío no rompe la agregación', () => {
    const result = aggregate([]);
    expect(result.n).toBe(0);
    expect(result.global.distribution.pctAlto).toBe(0);
  });
});

describe('CSV', () => {
  it('ida y vuelta conserva respuestas, datos generales y comentarios con comas, comillas y saltos de línea', () => {
    const original: ResponseRecord[] = [
      {
        responses: Array.from({ length: 58 }, (_, i) => (i % 4) + 1),
        demographics: { area: 'Operativa', genero: 'Femenino', edad: '25-34 años' },
        comment: 'Hay "mucha" carga, sobre todo en cierre,\ny fines de semana',
        date: '2026-11-28',
      },
      { responses: all(4), demographics: {} },
    ];
    const { records, errors } = fromCsv(toCsv(original));
    expect(errors).toEqual([]);
    expect(records).toHaveLength(2);
    expect(records[0]).toEqual(original[0]);
    expect(records[1].responses).toEqual(all(4));
  });

  it('reporta filas inválidas sin descartar las válidas', () => {
    const good = toCsv([record(all(3))]);
    const bad = good + '\n' + good.split('\n')[1].replace(/,3,/, ',9,');
    const { records, errors } = fromCsv(bad);
    expect(records).toHaveLength(1);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/Fila 3/);
  });

  it('no incluye ningún identificador personal en las columnas', () => {
    const header = toCsv([]).split('\n')[0];
    expect(header).not.toMatch(/nombre|cedula|cédula|correo|email|telefono|teléfono/i);
  });
});


describe('separación de CSV y respaldos', () => {
  const sample: ResponseRecord = {
    responses: all(3),
    demographics: { area: 'Ventas, "Norte"' },
    date: '2026-12-02',
    comment: '@nota de ejemplo',
  };

  it('restaura sin prefijo ni pérdida el respaldo original', () => {
    expect(fromCsv(toCsv([sample]))).toEqual({ records: [sample], errors: [] });
  });

  it.each(['=', '+', '-', '@', '＝', '＋', '－', '＠'])('neutraliza el marcador inicial %s en campos de texto', (marker) => {
    const record = { ...sample, demographics: { area: marker + 'texto' }, comment: marker + 'texto' };
    const parsed = fromCsv(toSpreadsheetCsv([record]));
    expect(parsed.errors).toEqual([]);
    expect(parsed.records[0]?.comment).toBe("'" + marker + 'texto');
    expect(parsed.records[0]?.demographics.area).toBe("'" + marker + 'texto');
    expect(parsed.records[0]?.responses).toEqual(sample.responses);
  });

  it('preserva texto ordinario con comillas, comas y saltos', () => {
    const ordinary = { ...sample, comment: 'Línea 1, "comentario"\nLínea 2' };
    expect(fromCsv(toSpreadsheetCsv([ordinary]))).toEqual({ records: [ordinary], errors: [] });
  });
});
