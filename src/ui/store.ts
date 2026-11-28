import { useCallback, useEffect, useState } from 'react';
import { ResponseRecord } from '../engine/aggregate';

const KEY = 'riesgo-psicosocial:v1';

export interface Workspace {
  organization: string;
  appliedOn: string;
  records: ResponseRecord[];
}

const EMPTY: Workspace = { organization: '', appliedOn: '', records: [] };

function load(): Workspace {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Workspace;
    return {
      organization: parsed.organization ?? '',
      appliedOn: parsed.appliedOn ?? '',
      records: Array.isArray(parsed.records) ? parsed.records : [],
    };
  } catch {
    return EMPTY;
  }
}

/**
 * Los datos viven solo en este navegador. No se envía nada a un servidor.
 * Aviso: localStorage puede estar vacío o bloqueado según el navegador; por eso se exporta a CSV.
 */
export function useWorkspace() {
  const [workspace, setWorkspace] = useState<Workspace>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(workspace));
    } catch {
      /* almacenamiento no disponible: el usuario debe exportar a CSV */
    }
  }, [workspace]);

  const addRecord = useCallback((record: ResponseRecord) => {
    setWorkspace((w) => ({ ...w, records: [...w.records, record] }));
  }, []);

  const addRecords = useCallback((records: ResponseRecord[]) => {
    setWorkspace((w) => ({ ...w, records: [...w.records, ...records] }));
  }, []);

  const removeLast = useCallback(() => {
    setWorkspace((w) => ({ ...w, records: w.records.slice(0, -1) }));
  }, []);

  const clear = useCallback(() => setWorkspace((w) => ({ ...w, records: [] })), []);

  const setMeta = useCallback((meta: Partial<Pick<Workspace, 'organization' | 'appliedOn'>>) => {
    setWorkspace((w) => ({ ...w, ...meta }));
  }, []);

  return { workspace, addRecord, addRecords, removeLast, clear, setMeta };
}
