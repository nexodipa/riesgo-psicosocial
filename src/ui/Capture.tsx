import { useMemo, useRef, useState } from 'react';
import { ITEMS, ITEM_COUNT } from '../engine/instrument';
import { parseDigitString, scoreRespondent } from '../engine/scoring';
import { ResponseRecord } from '../engine/aggregate';
import { Card, Demographics, DemographicsFields, LevelBadge, buttonClass, ghostButtonClass } from './parts';

/**
 * Captura rápida para cuestionarios en papel: se teclean los 58 dígitos (1 a 4) de corrido.
 * La herramienta oficial del Ministerio obliga a transcribir ítem por ítem en una hoja de cálculo.
 */
export function Capture({
  count,
  appliedOn,
  onAdd,
  onUndo,
}: {
  count: number;
  appliedOn: string;
  onAdd: (record: ResponseRecord) => void;
  onUndo: () => void;
}) {
  const [digits, setDigits] = useState('');
  const [demographics, setDemographics] = useState<Demographics>({});
  const [comment, setComment] = useState('');
  const [keepDemographics, setKeepDemographics] = useState(false);
  const [notice, setNotice] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => parseDigitString(digits), [digits]);
  const complete = parsed.responses.length === ITEM_COUNT && parsed.invalid.length === 0;
  const tooMany = parsed.responses.length > ITEM_COUNT;
  const preview = complete ? scoreRespondent(parsed.responses) : null;

  function submit() {
    if (!complete) return;
    onAdd({
      responses: parsed.responses,
      demographics,
      comment: comment.trim() || undefined,
      date: appliedOn || undefined,
    });
    setNotice(`Cuestionario ${count + 1} guardado.`);
    setDigits('');
    setComment('');
    if (!keepDemographics) setDemographics({});
    inputRef.current?.focus();
  }

  return (
    <div className="space-y-5">
      <Card title="Datos generales del cuestionario (opcionales)">
        <DemographicsFields value={demographics} onChange={setDemographics} />
        <label className="mt-3 flex items-center gap-2 text-sm text-neutral-700">
          <input type="checkbox" checked={keepDemographics} onChange={(e) => setKeepDemographics(e.target.checked)} />
          Mantener estos datos para el siguiente cuestionario
        </label>
        <p className="mt-2 text-xs text-neutral-500">
          Combinar varios datos generales en grupos pequeños puede permitir reconocer a una persona. Registra solo los que necesites
          para el análisis.
        </p>
      </Card>

      <Card title="Respuestas del cuestionario">
        <label className="block text-sm font-medium" htmlFor="digits">
          Teclea las 58 respuestas seguidas (4 = completamente de acuerdo … 1 = en desacuerdo)
        </label>
        <input
          id="digits"
          ref={inputRef}
          autoFocus
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          value={digits}
          onChange={(e) => {
            setNotice('');
            setDigits(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="4 3 3 2 4 …"
          className="mt-2 w-full rounded border border-neutral-300 px-3 py-2 font-mono text-lg tracking-wider"
        />
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" aria-live="polite">
          <span className={complete ? 'font-semibold text-emerald-700' : 'text-neutral-600'}>
            {parsed.responses.length} de {ITEM_COUNT} respuestas
          </span>
          {parsed.invalid.length > 0 && (
            <span className="font-semibold text-red-700">
              Valores no válidos: {parsed.invalid.join(' ')} (solo se admiten 1, 2, 3 y 4)
            </span>
          )}
          {tooMany && <span className="font-semibold text-red-700">Sobran {parsed.responses.length - ITEM_COUNT} respuestas</span>}
          {notice && <span className="text-emerald-700">{notice}</span>}
        </div>

        {preview && (
          <p className="mt-3 text-sm">
            Resultado global: <strong>{preview.global.score}</strong> de 232 · <LevelBadge level={preview.global.level} />
          </p>
        )}

        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-neutral-600">Ver respuestas ítem por ítem</summary>
          <ol className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1 md:grid-cols-2">
            {ITEMS.map((text, i) => (
              <li key={i} className="flex gap-2">
                <span className="w-6 shrink-0 text-right tabular-nums text-neutral-400">{i + 1}</span>
                <span className="w-4 shrink-0 font-mono font-semibold">{parsed.responses[i] ?? '·'}</span>
                <span className="text-neutral-600">{text}</span>
              </li>
            ))}
          </ol>
        </details>

        <label className="mt-4 block text-sm">
          <span className="mb-1 block font-medium">Observaciones y comentarios (opcional)</span>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            className="w-full rounded border border-neutral-300 px-3 py-2"
          />
        </label>

        <div className="mt-4 flex flex-wrap gap-3">
          <button className={buttonClass} disabled={!complete} onClick={submit}>
            Guardar cuestionario (Enter)
          </button>
          <button className={ghostButtonClass} disabled={count === 0} onClick={onUndo}>
            Deshacer el último
          </button>
        </div>
      </Card>
    </div>
  );
}
