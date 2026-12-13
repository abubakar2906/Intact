import Link from 'next/link';
import { ResultsChart } from '@/components/ResultsChart';
import { experiments, formatDate, getExperimentData } from '@/lib/data';
import { pad } from '@/lib/phases';

const PLAN = 'https://github.com/abubakar2906/Intact/blob/main/PLAN.md';

export default function Home() {
  const tries = experiments.reduce((n, e) => n + getExperimentData(e.slug).runCount, 0);
  return (
    <>
      <section className="pt-12 pb-14 sm:pt-16">
        <h1 className="max-w-3xl text-[32px] font-semibold leading-[1.15] sm:text-[40px]">A benchmark for AI agents that move money.</h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted">
          Agents get payment tools from a made-up provider that fails the way real ones do. We grade where the money went, from the provider’s own records, never from what the agent said. Every try is published: {tries.toLocaleString('en-GB')} so far.
        </p>
        <p className="mt-5 flex gap-5 text-[15px]">
          <Link href="/method" className="underline underline-offset-4">How it works</Link>
          <a href="https://github.com/abubakar2906/Intact" className="underline underline-offset-4">Code and raw results</a>
        </p>
      </section>

      <h2 className="border-t border-line pt-10 text-[22px] font-semibold">Results</h2>
      {experiments.map((e) => {
        const d = getExperimentData(e.slug);
        return (
          <section key={e.slug} className="mt-10 border-b border-line pb-12">
            <p className="text-[14px] text-faint">Experiment {pad(e.number)}, {formatDate(e.date)}, {d.runCount} tries</p>
            <h3 className="mt-1 text-[20px] font-semibold"><Link href={`/experiments/${e.slug}`} className="hover:underline">{e.eyebrow}</Link></h3>
            <p className="mt-2 max-w-3xl text-[16px] leading-relaxed text-muted">{e.claim}</p>
            <div className="mt-8"><ResultsChart exp={e} data={d} setups={e.keySetups} /></div>
            <Link href={`/experiments/${e.slug}`} className="mt-8 inline-block text-[15px] underline underline-offset-4">Full results, every setup and every try</Link>
          </section>
        );
      })}

      <section className="mt-10">
        <h2 className="text-[22px] font-semibold">In progress</h2>
        <ul className="mt-4 flex flex-col gap-3 text-[16px]">
          <li><span className="font-medium">Experiment 04, idempotency keys.</span> <span className="text-muted">Does a key on the payment tool stop a double payment if the agent has to remember to use it?</span></li>
          <li><span className="font-medium">Experiment 05, Omni 1.1.</span> <span className="text-muted">LaunchVerse’s new model on the same traps. Waiting on credits.</span></li>
        </ul>
        <a href={PLAN} className="mt-5 inline-block text-[15px] underline underline-offset-4">The plans, written before each run</a>
      </section>
    </>
  );
}
