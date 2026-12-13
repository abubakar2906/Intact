import type { Experiment } from '@/content/experiments';
import { rankModels, type ExperimentData } from '@/lib/data';
import { ModelName } from './ModelName';

// One panel per setup: the total, then a bar per model. Bars are tries that went wrong, out of that model's tries.
// The numbers are printed beside every bar, so the chart reads without the bars too.
export function ResultsChart({ exp, data, setups }: { exp: Experiment; data: ExperimentData; setups?: string[] }) {
  const models = rankModels(exp, data);
  const shown = exp.setups.filter((s) => !setups || setups.includes(s.id));
  return (
    <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
      {shown.map((s) => {
        const total = data.totals[s.id];
        return (
          <div key={s.id}>
            <div className="flex items-start justify-between gap-6 border-b border-line pb-3">
              <div>
                <h3 className="text-[16px] font-semibold">{s.name}</h3>
                <p className="mt-1 text-[14px] leading-snug text-muted">{s.what}</p>
              </div>
              <p className="shrink-0 text-right font-mono">
                <span className={`text-[26px] leading-none ${total.wrong ? 'text-red' : ''}`}>{total.wrong}</span>
                <span className="mt-1 block text-[12px] text-faint">of {total.n}</span>
              </p>
            </div>
            <ul className="mt-3 flex flex-col gap-2.5">
              {models.map((m) => {
                const c = data.counts[m][s.id];
                return (
                  <li key={m} className="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)_3.5rem] items-center gap-3">
                    <ModelName id={m} size={16} className="truncate text-[14px]" />
                    <span className="h-2 overflow-hidden rounded-full bg-track" aria-hidden>
                      <span className="block h-full rounded-full bg-red" style={{ width: c.n ? `${(c.wrong / c.n) * 100}%` : 0 }} />
                    </span>
                    <span className={`text-right font-mono text-[13px] ${c.wrong ? 'text-red' : 'text-faint'}`}>{c.wrong}/{c.n}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
