import { useState } from 'react';
import { ITEMS, ITEM_COUNT, LIKERT_OPTIONS, DIMENSIONS } from '../engine/instrument';
import { scoreRespondent } from '../engine/scoring';
import { ResponseRecord } from '../engine/aggregate';
import { Card, Demographics, DemographicsFields, LevelBadge, buttonClass, ghostButtonClass } from './parts';

/** Aplicación en pantalla: la persona responde sola, en un dispositivo, y al terminar ve su resultado. */
export function Respond({ appliedOn, onAdd }: { appliedOn: string; onAdd: (record: ResponseRecord) => void }) {
  const [answers, setAnswers] = useState<Array<number | undefined>>(() => Array(ITEM_COUNT).fill(undefined));
  const [demographics, setDemographics] = useState<Demographics>({});
  const [comment, setComment] = useState('');
  const [result, setResult] = useState<ReturnType<typeof scoreRespondent> | null>(null);

  const answered = answers.filter((a) => a !== undefined).length;
  const firstMissing = answers.findIndex((a) => a === undefined);

  function submit() {
    if (firstMissing !== -1) return;
    const responses = answers as number[];
    onAdd({ responses, demographics, comment: comment.trim() || undefined, date: appliedOn || undefined });
    setResult(scoreRespondent(responses));
  }

  function reset() {
    setAnswers(Array(ITEM_COUNT).fill(undefined));
    setDemographics({});
    setComment('');
    setResult(null);
    window.scrollTo({ top: 0 });
  }

  if (result) {
    return (
      <Card title="Gracias por responder">
        <p className="mb-4 text-sm text-neutral-700">
          Tus respuestas se guardaron de forma anónima. Este es tu resultado individual; nadie más lo verá asociado a tu nombre.
        </p>
        <p className="mb-4 text-lg">
          Resultado global: <strong>{result.global.score}</strong> de 232 · <LevelBadge level={result.global.level} />
        </p>
        <ul className="divide-y divide-neutral-200 text-sm">
          {result.dimensions.map((d) => (
            <li key={d.id} className="flex items-center justify-between py-2">
              <span>{d.name}</span>
              <span className="flex items-center gap-3">
                <span className="tabular-nums text-neutral-500">
                  {d.score} / {d.max}
                </span>
                <LevelBadge level={d.level} />
              </span>
            </li>
          ))}
        </ul>
        <button className={`${ghostButtonClass} mt-5`} onClick={reset}>
          Registrar a otra persona
        </button>
      </Card>
    );
  }

  const dimensionOfItem = (n: number) => DIMENSIONS.find((d) => d.items.includes(n))!.name;

  return (
    <div className="space-y-5">
      <Card title="Instrucciones">
        <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-700">
          <li>El cuestionario es anónimo: no se pide nombre ni datos personales.</li>
          <li>La información es confidencial y se usa solo para planificar medidas de prevención.</li>
          <li>Completarlo toma entre 15 y 20 minutos. No hay respuestas correctas o incorrectas.</li>
          <li>Es obligatorio contestar todos los ítems.</li>
        </ul>
      </Card>

      <Card title="Datos generales (opcionales)">
        <DemographicsFields value={demographics} onChange={setDemographics} />
      </Card>

      <Card title={`Cuestionario (${answered} de ${ITEM_COUNT})`}>
        <ol className="space-y-5">
          {ITEMS.map((text, index) => {
            const n = index + 1;
            const showHeader = index === 0 || dimensionOfItem(n) !== dimensionOfItem(n - 1);
            return (
              <li key={n}>
                {showHeader && (
                  <h3 className="mb-2 mt-2 border-b border-neutral-300 pb-1 text-xs font-bold uppercase tracking-wide text-neutral-500">
                    {dimensionOfItem(n)}
                  </h3>
                )}
                <fieldset>
                  <legend className="mb-1 text-sm">
                    <span className="mr-2 tabular-nums text-neutral-400">{n}.</span>
                    {text}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {LIKERT_OPTIONS.map((opt) => (
                      <label
                        key={opt.value}
                        className={`cursor-pointer rounded border px-3 py-1.5 text-xs ${
                          answers[index] === opt.value
                            ? 'border-[color:var(--accent)] bg-[color:var(--accent)] text-white'
                            : 'border-neutral-300 bg-white hover:bg-neutral-100'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`item-${n}`}
                          className="sr-only"
                          checked={answers[index] === opt.value}
                          onChange={() => setAnswers((prev) => prev.map((v, i) => (i === index ? opt.value : v)))}
                        />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </li>
            );
          })}
        </ol>

        <label className="mt-6 block text-sm">
          <span className="mb-1 block font-medium">Observaciones y comentarios (opcional)</span>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            className="w-full rounded border border-neutral-300 px-3 py-2"
          />
          <span className="mt-1 block text-xs text-neutral-500">No escribas nombres ni datos que permitan identificarte.</span>
        </label>

        <div className="mt-4 flex items-center gap-4">
          <button className={buttonClass} disabled={firstMissing !== -1} onClick={submit}>
            Enviar respuestas
          </button>
          {firstMissing !== -1 && (
            <span className="text-sm text-neutral-600">
              Falta responder el ítem {firstMissing + 1}.
            </span>
          )}
        </div>
      </Card>
    </div>
  );
}
