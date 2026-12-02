import { useState } from 'react';
import { Capture } from './Capture';
import { Respond } from './Respond';
import { Results } from './Results';
import { useWorkspace } from './store';

type Tab = 'captura' | 'responder' | 'resultados';

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'captura', label: 'Captura rápida' },
  { id: 'responder', label: 'Responder en pantalla' },
  { id: 'resultados', label: 'Resultados e informe' },
];

export function App() {
  const [tab, setTab] = useState<Tab>('captura');
  const { workspace, addRecord, addRecords, removeLast, clear, setMeta } = useWorkspace();

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16">
      <header className="no-print flex flex-wrap items-end justify-between gap-3 py-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--accent)]">Nexo Digital Partners</p>
          <h1 className="text-2xl font-bold">Riesgo psicosocial</h1>
          <p className="text-sm text-neutral-600">
            Demostración independiente basada en el cuestionario del Ministerio del Trabajo.
          </p>
        </div>
        <p className="text-sm tabular-nums text-neutral-600">
          <strong>{workspace.records.length}</strong> cuestionarios guardados
        </p>
      </header>

      <aside className="no-print mb-4 rounded border border-amber-300 bg-amber-50 p-3 text-sm text-neutral-900">
        Solo datos ficticios. No introduzcas ni importes respuestas reales, datos de salud ni información identificable.
      </aside>

      <nav className="no-print mb-5 flex gap-1 border-b border-neutral-300" aria-label="Secciones">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? 'page' : undefined}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === t.id
                ? 'border-[color:var(--accent)] text-[color:var(--accent)]'
                : 'border-transparent text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main>
        {tab === 'captura' && (
          <Capture count={workspace.records.length} appliedOn={workspace.appliedOn} onAdd={addRecord} onUndo={removeLast} />
        )}
        {tab === 'responder' && <Respond appliedOn={workspace.appliedOn} onAdd={addRecord} />}
        {tab === 'resultados' && (
          <Results workspace={workspace} onAddMany={addRecords} onClear={clear} onMeta={setMeta} />
        )}
      </main>
    </div>
  );
}
