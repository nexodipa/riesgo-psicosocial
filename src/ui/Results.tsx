import { useMemo, useRef, useState } from 'react';
import { DEMOGRAPHIC_FIELDS, DEMOGRAPHIC_LABELS, DemographicKey, LEVEL_DESCRIPTION } from '../engine/instrument';
import {
  aggregate,
  AggregateRow,
  DEFAULT_MIN_GROUP_SIZE,
  fromCsv,
  ResponseRecord,
  segmentBy,
  toCsv,
  toSpreadsheetCsv,
} from '../engine/aggregate';
import { Card, DistributionBar, LevelBadge, buttonClass, ghostButtonClass } from './parts';
import { Workspace } from './store';

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function RowTable({ rows, caption }: { rows: AggregateRow[]; caption: string }) {
  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-neutral-300 text-left text-xs uppercase tracking-wide text-neutral-500">
          <th className="py-2 pr-3 font-semibold">Dimensión</th>
          <th className="w-24 py-2 pr-3 font-semibold">Promedio</th>
          <th className="w-72 py-2 font-semibold">Personas por nivel</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="avoid-break border-b border-neutral-100 align-top">
            <td className="py-2 pr-3">{row.name}</td>
            <td className="py-2 pr-3 tabular-nums">
              {row.distribution.meanScore} <span className="text-neutral-400">/ {row.max}</span>
            </td>
            <td className="py-2">
              <DistributionBar d={row.distribution} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Results({
  workspace,
  onAddMany,
  onClear,
  onMeta,
}: {
  workspace: Workspace;
  onAddMany: (records: ResponseRecord[]) => void;
  onClear: () => void;
  onMeta: (meta: Partial<Pick<Workspace, 'organization' | 'appliedOn'>>) => void;
}) {
  const { records } = workspace;
  const result = useMemo(() => aggregate(records), [records]);
  const [segmentKey, setSegmentKey] = useState<DemographicKey>('area');
  const [importMessage, setImportMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const segments = useMemo(() => segmentBy(records, segmentKey), [records, segmentKey]);
  const comments = records.map((r) => r.comment).filter((c): c is string => Boolean(c));

  async function handleImport(file: File | undefined) {
    if (!file) return;
    const { records: imported, errors } = fromCsv(await file.text());
    if (imported.length > 0) onAddMany(imported);
    setImportMessage(
      `${imported.length} cuestionarios importados` + (errors.length ? `; ${errors.length} filas con problemas (${errors[0]})` : ''),
    );
    if (fileRef.current) fileRef.current.value = '';
  }

  const mainDimensions = result.dimensions.filter((d) => d.id !== 'otros');
  const otros = result.dimensions.find((d) => d.id === 'otros')!;

  return (
    <div className="space-y-5">
      <Card className="no-print" title="Datos de la aplicación">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block font-medium">Empresa o institución</span>
            <input
              className="w-full rounded border border-neutral-300 px-3 py-2"
              value={workspace.organization}
              onChange={(e) => onMeta({ organization: e.target.value })}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Fecha de aplicación</span>
            <input
              type="date"
              className="w-full rounded border border-neutral-300 px-3 py-2"
              value={workspace.appliedOn}
              onChange={(e) => onMeta({ appliedOn: e.target.value })}
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className={buttonClass} disabled={records.length === 0} onClick={() => window.print()}>
            Imprimir o guardar informe en PDF
          </button>
          <button
            className={ghostButtonClass}
            disabled={records.length === 0}
            onClick={() => download('respuestas-riesgo-psicosocial.csv', toSpreadsheetCsv(records), 'text/csv;charset=utf-8')}
          >
            CSV para hoja de cálculo
          </button>
          <button
            className={ghostButtonClass}
            disabled={records.length === 0}
            onClick={() => download('respuestas-riesgo-psicosocial.psico-backup', toCsv(records), 'application/octet-stream')}
          >
            Guardar respaldo para la app
          </button>
          <button className={ghostButtonClass} onClick={() => fileRef.current?.click()}>
            Importar respaldo o CSV ficticio
          </button>
          <input ref={fileRef} type="file" accept=".psico-backup,.csv,text/csv" className="hidden" onChange={(e) => handleImport(e.target.files?.[0])} />
          <button
            className={ghostButtonClass}
            disabled={records.length === 0}
            onClick={() => {
              if (window.confirm('Se borrarán todos los cuestionarios guardados en este navegador. ¿Continuar?')) onClear();
            }}
          >
            Borrar datos
          </button>
        </div>
        {importMessage && <p className="mt-2 text-sm text-neutral-700">{importMessage}</p>}
        <p className="mt-3 text-xs text-neutral-500">
          Los datos se guardan sin cifrado en este navegador. Abre el CSV de visualización en tu hoja de cálculo. El respaldo conserva valores originales: úsalo solo para importar a esta app; no lo abras en una hoja de cálculo.
        </p>
      </Card>

      {records.length === 0 ? (
        <Card>
          <p className="text-sm text-neutral-600">
            Aún no hay cuestionarios. Usa la pestaña «Captura rápida» para transcribir cuestionarios en papel, o «Responder en pantalla».
          </p>
        </Card>
      ) : (
        <div className="print-page space-y-5">
          <header className="hidden print:block">
            <p className="text-xs uppercase tracking-widest text-neutral-500">Informe de evaluación de riesgo psicosocial</p>
            <h1 className="text-2xl font-bold">{workspace.organization || 'Empresa o institución'}</h1>
            <p className="text-sm text-neutral-600">
              Aplicación: {workspace.appliedOn || 'sin fecha'} · Cuestionarios válidos: {result.n}
            </p>
          </header>

          <Card title="Resultado global">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <p className="text-sm">
                <strong className="text-2xl tabular-nums">{result.n}</strong> cuestionarios · promedio{' '}
                <strong className="tabular-nums">{result.global.distribution.meanScore}</strong> de 232
              </p>
              <LevelBadge level={result.global.distribution.meanLevel} />
            </div>
            <div className="mt-3 max-w-md">
              <DistributionBar d={result.global.distribution} />
            </div>
            {result.n < DEFAULT_MIN_GROUP_SIZE && (
              <p className="mt-3 rounded border border-amber-300 bg-amber-50 p-2 text-sm text-amber-900">
                Con menos de {DEFAULT_MIN_GROUP_SIZE} cuestionarios, los resultados pueden permitir reconocer a una persona. Evita
                publicarlos.
              </p>
            )}
          </Card>

          <Card title="Dimensiones que requieren atención primero">
            <ol className="space-y-1 text-sm">
              {result.priorities.slice(0, 3).map((p, i) => (
                <li key={p.id} className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold">
                    {i + 1}. {p.name}
                  </span>
                  <span className="text-neutral-600">
                    {p.distribution.pctAlto}% en riesgo alto · {p.distribution.pctMedio}% en riesgo medio
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-neutral-500">
              Orden por proporción de personas en riesgo alto y luego medio. Es un insumo para el plan de acción, no sustituye el
              criterio del responsable.
            </p>
          </Card>

          <Card title="Resultado por dimensión">
            <RowTable rows={mainDimensions} caption="Resultado por dimensión" />
          </Card>

          <Card title="Otros puntos importantes">
            <RowTable rows={[otros, ...result.subdimensions]} caption="Otros puntos importantes y sus áreas" />
            <p className="mt-2 text-xs text-neutral-500">
              Según la guía oficial, esta dimensión es el punto de partida para aplicar evaluaciones más específicas.
            </p>
          </Card>

          <Card title="Por grupo" className="no-print">
            <label className="text-sm">
              <span className="mr-2 font-medium">Dividir por</span>
              <select
                className="rounded border border-neutral-300 bg-white px-2 py-1.5"
                value={segmentKey}
                onChange={(e) => setSegmentKey(e.target.value as DemographicKey)}
              >
                {(Object.keys(DEMOGRAPHIC_FIELDS) as DemographicKey[]).map((k) => (
                  <option key={k} value={k}>
                    {DEMOGRAPHIC_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>
            <ul className="mt-3 divide-y divide-neutral-100 text-sm">
              {segments.map((s) => (
                <li key={s.value} className="grid grid-cols-[10rem_4rem_1fr] items-center gap-3 py-2">
                  <span>{s.value}</span>
                  <span className="tabular-nums text-neutral-500">n = {s.n}</span>
                  {s.result ? (
                    <DistributionBar d={s.result.global.distribution} />
                  ) : (
                    <span className="text-xs text-neutral-500">
                      {s.n === 0 ? 'Sin respuestas' : `Oculto: menos de ${DEFAULT_MIN_GROUP_SIZE} personas, para proteger el anonimato`}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </Card>

          {comments.length > 0 && (
            <Card title={`Observaciones y comentarios (${comments.length})`} className="no-print">
              <p className="mb-2 text-xs text-neutral-500">
                Revísalos antes de compartirlos: pueden contener nombres o detalles que identifiquen a alguien.
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {comments.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </Card>
          )}

          <Card title="Cómo leer el informe" className="avoid-break">
            <dl className="space-y-3 text-sm">
              {(['alto', 'medio', 'bajo'] as const).map((level) => (
                <div key={level}>
                  <dt>
                    <LevelBadge level={level} />
                  </dt>
                  <dd className="mt-1 text-neutral-700">{LEVEL_DESCRIPTION[level]}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 border-t border-neutral-200 pt-3 text-xs text-neutral-500">
              Instrumento: Cuestionario de evaluación de riesgo psicosocial del Ministerio del Trabajo del Ecuador (58 ítems, 8
              dimensiones). Las puntuaciones individuales y los intervalos de riesgo siguen la guía oficial de aplicación. La guía
              no define cómo consolidar a varias personas ni un tamaño mínimo de muestra: este informe muestra cuántas personas
              quedan en cada nivel por dimensión y el promedio como indicador de apoyo, y oculta subgrupos de menos de{' '}
              {DEFAULT_MIN_GROUP_SIZE} personas. La interpretación y el plan de acción corresponden al profesional responsable.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
