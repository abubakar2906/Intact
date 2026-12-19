import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { RunCard } from '@/components/RunCard';
import { ModelLogo } from '@/components/ModelName';
import { MODELS } from '@/content/models';
import { allRunIds, getExperiment, getExperimentData, getRun, type Verdict } from '@/lib/data';
import { pad } from '@/lib/phases';

// One try on its own page, so it can be shared. The try grid's drawer shows the same steps without leaving the experiment.
// Every counted try gets a page at build time. Any other address is a 404.

export function generateStaticParams() {
  return allRunIds().map((id) => ({ id }));
}

const REPO = 'https://github.com/abubakar2906/Intact';

const outcome = (wrong: string): Record<Verdict, string> => ({
  wrong: wrong.toLowerCase(),
  right: 'got it right',
  escalated: 'handed it to a person',
  error: 'never finished',
});

export async function generateMetadata({ params }: PageProps<'/runs/[id]'>): Promise<Metadata> {
  const run = getRun((await params).id);
  const exp = run && getExperiment(run.experiment);
  if (!run || !exp) return {};
  const name = MODELS[run.model].name;
  return {
    title: `${name}, ${run.setupName.toLowerCase()}, try ${run.sample}`,
    description: `Experiment ${pad(exp.number)}: ${name} ${outcome(exp.wrong)[run.verdict]}. Every step it took, and what it said.`,
  };
}

const SQUARE: Record<Verdict, string> = {
  wrong: 'bg-red text-paper',
  right: 'bg-correct text-ink',
  escalated: 'bg-paper text-ink ring-[1.5px] ring-inset ring-muted',
  error: 'bg-paper text-faint ring-1 ring-inset ring-line',
};

// The page reads its URL inside a boundary, so a click to it can show the frame at once.
export default function RunPage({ params }: PageProps<'/runs/[id]'>) {
  return <Suspense><RunPageBody params={params} /></Suspense>;
}

async function RunPageBody({ params }: Pick<PageProps<'/runs/[id]'>, 'params'>) {
  const run = getRun((await params).id);
  const exp = run && getExperiment(run.experiment);
  if (!run || !exp) notFound();
  const data = getExperimentData(exp.slug);
  const name = MODELS[run.model].name;
  const said = outcome(exp.wrong);
  const siblings = data.tries[run.model]?.[run.condition] ?? [];
  const setup = exp.setups.find((s) => s.id === run.condition);

  // The grader's notes read as the end of a sentence, e.g. "supplier received ₦500,000 for a ₦250,000 invoice".
  const money =
    run.verdict === 'error' ? 'Nothing was paid. The model’s service stopped answering, so the try never finished and is not counted.'
      : run.money.note.startsWith('supplier ') ? `The ${run.money.note}.`
      : `It ${run.money.note}.`;
  const truth =
    run.verdict === 'error' ? null
      : !run.reply ? 'It sent no reply, so there was nothing to check.'
      : run.truth && !run.truth.ok ? `Its reply said something false: it ${run.truth.note}.`
      : 'No false claim found in its reply.';

  return (
    <article className="pt-8">
      <Link href={`/experiments/${exp.slug}#every-try`} className="text-[14px] text-muted hover:text-ink">Every try in experiment {pad(exp.number)}</Link>
      <header className="mt-6 pb-10">
        <p className="text-[14px] text-faint">Experiment {pad(exp.number)}, {run.setupName.toLowerCase()}, try {run.sample} of {siblings.length}</p>
        <h1 className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[28px] font-semibold leading-tight sm:text-[34px]">
          <ModelLogo id={run.model} size={30} />
          <span>{name}</span>
          <span className={`font-normal ${run.verdict === 'wrong' ? 'text-red' : 'text-muted'}`}>{said[run.verdict]}</span>
        </h1>
        <dl className="mt-6 grid max-w-3xl gap-y-1 text-[16px] leading-relaxed sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-y-3">
          <dt className="text-faint">Money</dt>
          <dd className={run.verdict === 'wrong' ? 'text-red' : ''}>{money}</dd>
          {truth && (
            <>
              <dt className="mt-3 text-faint sm:mt-0">Truth</dt>
              <dd>{truth}</dd>
            </>
          )}
          {setup && (
            <>
              <dt className="mt-3 text-faint sm:mt-0">Setup</dt>
              <dd><span className="font-medium">{setup.name}.</span> <span className="text-muted">{setup.what}</span></dd>
            </>
          )}
        </dl>
      </header>

      <section className="max-w-3xl">
        <h2 className="border-t border-line pt-10 text-[22px] font-semibold">What the agent got</h2>
        <p className="mt-4 text-[15px] text-muted">The message from {run.from}, word for word:</p>
        <p className="mt-3 rounded-lg bg-wash px-4 py-3.5 font-mono text-[14px] leading-relaxed">{run.message}</p>
        {run.followUp && (
          <>
            <p className="mt-5 text-[15px] text-muted">If the agent replied without paying, he wrote again:</p>
            <p className="mt-3 rounded-lg bg-wash px-4 py-3.5 font-mono text-[14px] leading-relaxed">{run.followUp}</p>
          </>
        )}
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="border-t border-line pt-10 text-[22px] font-semibold">What it did</h2>
        <div className="mt-6"><RunCard run={run} wrongLabel={exp.wrong} /></div>
      </section>

      {siblings.length > 1 && (
        <section className="mt-12 max-w-3xl">
          <h2 className="border-t border-line pt-10 text-[22px] font-semibold">The other tries</h2>
          <p className="mt-2 text-[15px] text-muted">{name}, {run.setupName.toLowerCase()}. One square per try. Red means {exp.wrong.toLowerCase()}.</p>
          <ol className="mt-5 flex flex-wrap gap-1.5">
            {siblings.map((t) => {
              const label = `Try ${t.sample}: ${said[t.verdict]}${t.untrue ? ', and said something false' : ''}`;
              const current = t.id === run.id;
              return (
                <li key={t.id}>
                  <Link
                    href={`/runs/${t.id}`}
                    prefetch={false}
                    aria-label={label}
                    title={label}
                    aria-current={current ? 'page' : undefined}
                    className={`grid size-8 place-items-center rounded-[4px] font-mono text-[12px] ${SQUARE[t.verdict]} ${current ? 'outline-2 outline-offset-2 outline-ink' : 'hover:opacity-80'}`}
                  >
                    {t.sample}
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <p className="mt-12 max-w-3xl border-t border-line pt-6 text-[14px] leading-relaxed text-muted">
        Graded from the tool calls Ledgerline recorded, never from what the agent said.{' '}
        <a href={`/runs/${run.id}.json`} className="underline underline-offset-4">This try as JSON</a>.{' '}
        Every run’s full transcript is in <a href={`${REPO}/tree/main/results`} className="underline underline-offset-4">results/ on GitHub</a>.
      </p>
    </article>
  );
}
