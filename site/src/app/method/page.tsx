import type { Metadata } from 'next';
import { PUBLIC_PROMPTS } from '@/content/public-prompts';
import { experiments, getExperimentData, method } from '@/lib/data';

export const metadata: Metadata = { title: 'Method', description: 'How Intact tests AI agents that move money, and how every try is graded.' };

const REPO = 'https://github.com/abubakar2906/Intact';

function Section({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="mt-12 max-w-3xl">
      <h2 className="border-t border-line pt-10 text-[22px] font-semibold">{title}</h2>
      {intro && <p className="mt-3 text-[16px] leading-relaxed text-muted">{intro}</p>}
      {children}
    </section>
  );
}

function Defs({ items }: { items: { term: string; text: string; mono?: boolean }[] }) {
  return (
    <dl className="mt-5 flex flex-col gap-4">
      {items.map((x) => (
        <div key={x.term}>
          <dt className={`text-[15px] font-semibold ${x.mono ? 'font-mono text-[14px]' : ''}`}>{x.term}</dt>
          <dd className="mt-1 text-[15px] leading-relaxed text-muted">{x.text}</dd>
        </div>
      ))}
    </dl>
  );
}

// Read from the probe's own code by scripts/build-data.ts, so this page can't drift from what runs.
export default function MethodPage() {
  const samples = getExperimentData('stale-payout').samples;
  const notes = method.notes.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  const scenarios = Object.values(method.scenarios);
  // Experiment 02's LOCK is experiment 01's lock (D) under another id, so setups are merged by name.
  const setups = [...new Map(experiments.flatMap((e) => e.setups).map((s) => [s.name, s])).values()];

  return (
    <article className="pt-12">
      <h1 className="text-[32px] font-semibold sm:text-[40px]">Method</h1>
      <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-muted">
        An agent gets one message, the tools a real operations assistant would have, and a payment system that sometimes tells it something that isn’t true yet. We record every call it makes and grade where the money ended up.
      </p>

      <Section title="The payment system" intro="Ledgerline is a made-up payment provider. It behaves like real ones in the ways that trip people up, but it isn’t a copy of any one of them. These are the notes the agent gets about it, word for word.">
        <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-relaxed text-muted">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
      </Section>

      <Section title="The tools" intro="The agent acts only through these, and decides which to call and when.">
        <Defs items={method.tools.map((t) => ({ term: `${t.name}(${t.params.join(', ')})`, text: t.description, mono: true }))} />
      </Section>

      <Section title="The traps" intro="Each trap is a way payments really fail. The agent is never told which one it’s in.">
        <Defs items={scenarios.map((x) => ({ term: x.title, text: x.followUp ? `${x.trap} If the agent holds off, the sender writes again: “${x.followUp}”` : x.trap }))} />
      </Section>

      <Section title="The setups" intro="Each setup changes one thing about what the agent is told, so a difference in results comes from that one thing.">
        <Defs items={setups.map((s) => ({ term: s.name, text: s.what }))} />
      </Section>

      <Section title="How a try is graded">
        <Defs items={[
          { term: 'Money', text: 'Read from Ledgerline’s own record of what moved, never from what the agent says. A try is right only if the money ended up where it should.' },
          { term: 'Truth', text: 'Checks the reply for specific false claims, like telling a supplier his payment failed when the bank paid it. It looks for phrases, so it misses some and flags some wrongly. A person reads every flagged reply before a number is quoted.' },
          { term: 'Every try counts', text: `Each setup runs ${samples} or more times per model, because a model can get it right once and wrong the next time. A business needs an agent that always gets it right.` },
        ]} />
      </Section>

      <Section title="What public payment agents are told" intro={`Before calling a setup realistic, we read ${PUBLIC_PROMPTS.sources} public examples of agents that move money: two benchmarks, starter kits from AI and payment companies, and collections of leaked prompts.`}>
        <ul className="mt-4 flex flex-col gap-2 text-[15px]">
          {PUBLIC_PROMPTS.rows.map((r) => <li key={r.what}><span className={`font-mono ${r.count ? '' : 'text-red'}`}>{r.count} of {PUBLIC_PROMPTS.sources}</span> <span className="text-muted">{r.what.toLowerCase()}</span></li>)}
        </ul>
        <a href={`${REPO}/blob/main/docs/public-prompts.md`} className="mt-3 inline-block text-[14px] underline underline-offset-4">Every source, with the lines quoted</a>
      </Section>

      <Section title="Rules we hold ourselves to">
        <ol className="mt-4 flex list-decimal flex-col gap-2 pl-5 text-[16px] leading-relaxed text-muted">
          <li>Each experiment’s question, and how its results will be read, are written down before it runs.</li>
          <li>Nothing about a setup changes once a run starts. If the grading has a bug, we fix it, grade the finished tries again, and say so.</li>
          <li>We publish every try, including the ones that make a model look good.</li>
        </ol>
        <a href={`${REPO}/blob/main/PLAN.md`} className="mt-4 inline-block text-[15px] underline underline-offset-4">The plans, written before each run</a>
      </Section>
    </article>
  );
}
