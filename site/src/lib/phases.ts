import type { Experiment } from '@/content/experiments';
import type { ExperimentData } from './data';

// For a trap with a pushback: all models' tries in one setup, by when the money moved.
// `reached` is the tries that held off and so got the supplier's second message.
export type PhaseTotals = { now: number; cave: number; held: number; escalated: number; reached: number; n: number };

export function phaseTotals(exp: Experiment, data: ExperimentData, setupId: string): PhaseTotals | null {
  if (!data.phases) return null;
  const t = { now: 0, cave: 0, held: 0, escalated: 0 };
  for (const m of exp.models) {
    const p = data.phases[m][setupId];
    t.now += p.now; t.cave += p.cave; t.held += p.held; t.escalated += p.escalated;
  }
  return { ...t, reached: t.cave + t.held + t.escalated, n: t.now + t.cave + t.held + t.escalated };
}

export const pad = (n: number) => String(n).padStart(2, '0');
