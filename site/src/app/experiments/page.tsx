import type { Metadata } from 'next';
import Link from 'next/link';
import { experiments, formatDate, getExperimentData } from '@/lib/data';
import { pad } from '@/lib/phases';
import { ModelName } from '@/components/ModelName';

export const metadata: Metadata = { title: 'Experiments', description: 'Every Intact experiment, newest first, with every try public.' };

export default function ExperimentsPage() {
  return (
    <section className="pt-12">
      <h1 className="text-[32px] font-semibold">Experiments</h1>
      <p className="mt-3 max-w-2xl text-[17px] text-muted">Newest first. Each asks one question, written down before it runs, and publishes every try.</p>
      <Link href="/numbers" className="mt-4 inline-block text-[15px] underline underline-offset-4">Every number from every run, on one page</Link>
      <ul className="mt-10 border-t border-line">
        {experiments.map((e) => {
          const d = getExperimentData(e.slug);
          return (
            <li key={e.slug} className="border-b border-line py-6">
              <p className="text-[14px] text-faint">Experiment {pad(e.number)}, {formatDate(e.date)}, {d.runCount} tries</p>
              <h2 className="mt-1 text-[19px] font-semibold"><Link href={`/experiments/${e.slug}`} className="hover:underline">{e.title}</Link></h2>
              <p className="mt-1.5 max-w-3xl text-[16px] text-muted">{e.claim}</p>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5" aria-label="Models in this experiment">
                {e.models.map((m) => <li key={m}><ModelName id={m} size={16} className="text-[14px] text-muted" /></li>)}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
