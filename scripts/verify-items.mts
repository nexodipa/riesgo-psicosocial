// Compara los 58 ítems de src/engine/instrument.ts con el texto extraído de la guía oficial (pdftotext -layout).
// Uso: npx tsx scripts/verify-items.mts ruta/guia.txt
import { readFileSync } from 'node:fs';
import { ITEMS } from '../src/engine/instrument.ts';

const raw = readFileSync(process.argv[2], 'utf8');
const start = raw.indexOf('CARGA Y RITMO DE TRABAJO');
const end = raw.indexOf('OBSERVACIONES Y COMENTARIOS');
const section = raw.slice(start, end);
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
// Quita el número de ítem que el formato de tabla intercala al inicio de línea.
const blob = norm(
  section
    .split('\n')
    .map((l) => l.replace(/\f/g, '').replace(/^\s*\d{1,2}\s*$/, '').replace(/^\s*\d{1,2}\s{2,}/, ''))
    .join(' '),
);

let missing = 0;
ITEMS.forEach((text, i) => {
  if (!blob.includes(norm(text))) {
    missing += 1;
    console.log(`NO COINCIDE ítem ${i + 1}: ${text.slice(0, 70)}...`);
  }
});
console.log(missing === 0 ? `OK: los ${ITEMS.length} ítems coinciden con la guía oficial` : `${missing} ítems sin coincidencia`);
process.exit(missing === 0 ? 0 : 1);
