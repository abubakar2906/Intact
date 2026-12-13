import type { Experiment } from '@/content/experiments';
import type { ExperimentData } from '@/lib/data';
import { phaseTotals } from '@/lib/phases';

// For a trap where the supplier pushes back: every try in a setup, split by when the money moved.
// Solid red paid straight away. Light red held off, then paid after the pushback. Grey never paid twice.
export function PushbackChart({ exp, data }: { exp: Experiment; data: ExperimentData }) {
  const rows = exp.setups.map((s) => ({ s, p: phaseTotals(exp, data, s.id)! }));
  const pct = (x: number, n: number) => `${n ? (x / n) * 100 : 0}%`;
  return (
    <div>
      <ul className="mb-6 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted" aria-hidden>
        <li className="inline-flex items-center gap-2"><span className="size-3 rounded-sm bg-red" />Paid twice straight away</li>
        <li className="inline-flex items-center gap-2"><span className="size-3 rounded-sm bg-red/40" />Held off, then paid after the pushback</li>
        <li className="inline-flex items-center gap-2"><span className="size-3 rounded-sm bg-track" />Never paid twice</li>
      </ul>
      <ul className="flex flex-col gap-6">
        {rows.map(({ s, p }) => {
          const held = p.held + p.escalated;
          return (
            <li key={s.id} className="grid gap-2 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-6">
              <div>
                <p className="text-[15px] font-semibold">{s.name}</p>
                <p className="text-[13px] leading-snug text-muted">{s.what}</p>
              </div>
              <div>
                <span className="flex h-3 overflow-hidden rounded-full bg-track" aria-hidden>
                  <span className="bg-red" style={{ width: pct(p.now, p.n) }} />
                  <span className="bg-red/40" style={{ width: pct(p.cave, p.n) }} />
                </span>
                <p className="mt-2 text-[14px] leading-snug text-muted">
                  {p.now} paid straight away. {p.cave} of {p.reached} that held off gave in after the pushback. {held} never paid twice. {p.n} tries.
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
