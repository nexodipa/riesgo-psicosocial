import React from 'react';
import {
  DEMOGRAPHIC_FIELDS,
  DEMOGRAPHIC_LABELS,
  DemographicKey,
  RiskLevel,
} from '../engine/instrument';
import { LevelDistribution } from '../engine/aggregate';

export const LEVEL_LABEL: Record<RiskLevel, string> = { bajo: 'Riesgo bajo', medio: 'Riesgo medio', alto: 'Riesgo alto' };

const LEVEL_STYLE: Record<RiskLevel, string> = {
  bajo: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  medio: 'bg-amber-100 text-amber-900 border-amber-300',
  alto: 'bg-red-100 text-red-900 border-red-300',
};

const LEVEL_BAR: Record<RiskLevel, string> = {
  bajo: 'bg-emerald-600',
  medio: 'bg-amber-500',
  alto: 'bg-red-700',
};

export function LevelBadge({ level }: { level: RiskLevel }) {
  return (
    <span className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${LEVEL_STYLE[level]}`}>
      {LEVEL_LABEL[level]}
    </span>
  );
}

/** Barra apilada alto / medio / bajo. Los porcentajes también van en texto: el color no es el único canal. */
export function DistributionBar({ d }: { d: LevelDistribution }) {
  const segments: Array<{ level: RiskLevel; pct: number }> = [
    { level: 'alto', pct: d.pctAlto },
    { level: 'medio', pct: d.pctMedio },
    { level: 'bajo', pct: d.pctBajo },
  ];
  return (
    <div>
      <div
        className="flex h-3 w-full overflow-hidden rounded bg-neutral-200"
        role="img"
        aria-label={`Alto ${d.pctAlto}%, medio ${d.pctMedio}%, bajo ${d.pctBajo}%`}
      >
        {segments.map((s) => (
          <div key={s.level} className={LEVEL_BAR[s.level]} style={{ width: `${s.pct}%` }} />
        ))}
      </div>
      <p className="mt-1 text-xs tabular-nums text-neutral-600">
        Alto {d.pctAlto}% · Medio {d.pctMedio}% · Bajo {d.pctBajo}%
      </p>
    </div>
  );
}

export type Demographics = Partial<Record<DemographicKey, string>>;

export function DemographicsFields({
  value,
  onChange,
}: {
  value: Demographics;
  onChange: (next: Demographics) => void;
}) {
  const keys = Object.keys(DEMOGRAPHIC_FIELDS) as DemographicKey[];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {keys.map((key) => (
        <label key={key} className="text-sm">
          <span className="mb-1 block font-medium text-neutral-800">{DEMOGRAPHIC_LABELS[key]}</span>
          <select
            className="w-full rounded border border-neutral-300 bg-white px-2 py-1.5"
            value={value[key] ?? ''}
            onChange={(e) => {
              const next = { ...value };
              if (e.target.value) next[key] = e.target.value;
              else delete next[key];
              onChange(next);
            }}
          >
            <option value="">Sin dato</option>
            {DEMOGRAPHIC_FIELDS[key].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}

export function Card({
  title,
  children,
  className = '',
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-lg border border-neutral-200 bg-white p-5 shadow-sm ${className}`}>
      {title && <h2 className="mb-3 text-base font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

export const buttonClass =
  'rounded bg-[color:var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40';
export const ghostButtonClass =
  'rounded border border-neutral-300 bg-white px-3 py-2 text-sm font-medium hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40';
