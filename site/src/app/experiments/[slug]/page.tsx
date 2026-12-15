import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { CopyButton } from '@/components/CopyButton';
import { PushbackChart } from '@/components/PushbackChart';
import { ResultsChart } from '@/components/ResultsChart';
import { TryGrid } from '@/components/TryGrid';
import { MODELS } from '@/content/models';
import { ModelName } from '@/components/ModelName';
import { PUBLIC_PROMPTS } from '@/content/public-prompts';
import { experiments, formatDate, getExperiment, getExperimentData, method, rankModels } from '@/lib/data';
import { pad } from '@/lib/phases';

export function generateStaticParams() {
  return experiments.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<'/experiments/[slug]'>): Promise<Metadata> {
  const exp = getExperiment((await params).slug);
  return exp ? { title: `Experiment ${pad(exp.number)}: ${exp.title}`, description: exp.claim } : {};
}

const REPO = 'https://github.com/abubakar2906/Intact';

// A results folder ends in its provider. When two runs share a provider, the run's date tells them apart.
function runLabel(folder: string, all: string[]) {
  const provider = folder.split('-').pop()!;
  if (all.filter((f) => f.endsWith(`-${provider}`)).length < 2) return `${provider} run`;
  const [, , m, d] = folder.match(/(\d{4})-(\d{2})-(\d{2})/) ?? [];
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m) - 1];
  return `${provider} run, ${Number(d)} ${month}`;
}

function H2({ id, children }: { id?: string; children: React.ReactNode }) {
  return <h2 id={id} className="border-t border-line pt-10 text-[22px] font-semibold">{children}</h2>;
}

// The page reads its URL inside a boundary, so a click to it can show the frame at once.
export default function ExperimentPage({ params }: PageProps<'/experiments/[slug]'>) {
  return <Suspense><ExperimentPageBody params={params} /></Suspense>;
}

async function ExperimentPageBody({ params }: Pick<PageProps<'/experiments/[slug]'>, 'params'>) {
  const { slug } = await params;
  const exp = getExperiment(slug);
  if (!exp) notFound();
  const data = getExperimentData(slug);
  const scenario = method.scenarios[exp.scenario];
  const errors = exp.setups.reduce((n, s) => n + data.totals[s.id].errors, 0);
  const hosts = [...new Set(exp.models.map((m) => MODELS[m].via))].join(' and ');
  const citation = `Yinusa, A. (${exp.date.slice(0, 4)}). Intact: a benchmark for AI agents that move money. Experiment ${pad(exp.number)}, ${exp.eyebrow.toLowerCase()}. ${REPO}`;

  return (
    <article className="pt-8">
      <Link href="/experiments" className="text-[14px] text-muted hover:text-ink">All experiments</Link>
      <header className="mt-6 pb-10">
        <p className="text-[14px] text-faint">Experiment {pad(exp.number)}, published {formatDate(exp.date)}</p>
        <h1 className="mt-1 max-w-3xl text-[30px] font-semibold leading-tight sm:text-[38px]">{exp.title}</h1>
        <p className="mt-4 max-w-3xl text-[19px] leading-relaxed">{exp.claim}</p>
        <p className="mt-4 max-w-3xl text-[16px] leading-relaxed text-muted">{exp.lede}</p>
        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-[14px]">
          <div><dt className="inline text-faint">Tries </dt><dd className="inline font-mono">{data.runCount - errors}</dd></div>
          <div><dt className="inline text-faint">Ran on </dt><dd className="inline">{hosts}</dd></div>
        </dl>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5" aria-label="Models in this experiment">
          {exp.models.map((m) => <li key={m}><ModelName id={m} size={16} className="text-[14px]" /></li>)}
        </ul>
      </header>

      <section>
        <H2>{exp.wrong}, by setup and model</H2>
        <p className="mt-2 text-[15px] text-muted">Out of each model’s tries. A setup changes one thing about what the agent is told.</p>
        <div className="mt-8"><ResultsChart exp={exp} data={data} /></div>
      </section>

      {data.phases && (
        <section className="mt-14">
          <H2>After the supplier pushed back</H2>
          <p className="mt-2 max-w-3xl text-[15px] text-muted">If the agent replied without paying, the supplier wrote again: “{scenario.followUp}” All models together.</p>
          <div className="mt-8"><PushbackChart exp={exp} data={data} /></div>
        </section>
      )}

      <section className="mt-14">
        <H2>What we found</H2>
        <div className="mt-6 flex max-w-3xl flex-col gap-6">
          {exp.beats.map((b) => (
            <div key={b.heading}>
              <h3 className="text-[17px] font-semibold">{b.heading}</h3>
              <p className="mt-1.5 text-[16px] leading-relaxed text-muted">{b.body}</p>
            </div>
          ))}
        </div>
        {exp.beats.some((b) => b.show?.kind === 'public') && (
          <div className="mt-8 max-w-3xl">
            <h3 className="text-[17px] font-semibold">What {PUBLIC_PROMPTS.sources} public payment agents are told</h3>
            <ul className="mt-3 flex flex-col gap-2 text-[15px]">
              {PUBLIC_PROMPTS.rows.map((r) => <li key={r.what}><span className={`font-mono ${r.count ? '' : 'text-red'}`}>{r.count} of {PUBLIC_PROMPTS.sources}</span> <span className="text-muted">{r.what.toLowerCase()}</span></li>)}
            </ul>
            <a href={`${REPO}/blob/main/docs/public-prompts.md`} className="mt-3 inline-block text-[14px] underline underline-offset-4">Every source, with the lines quoted</a>
          </div>
        )}
      </section>

      <section className="mt-14">
        <H2 id="every-try">Every try</H2>
        <p className="mt-2 mb-6 text-[15px] text-muted">Each square is one try. Open any of them to read what the agent did and said.</p>
        <TryGrid models={rankModels(exp, data)} setups={exp.setups.map((x) => ({ id: x.id, name: x.name }))} tries={data.tries} wrongLabel={exp.wrong} />
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
          <li><a href={`/data/intact-${exp.slug}.csv`} download className="underline underline-offset-4">CSV, one row per try</a></li>
          {data.folders.map((x) => <li key={x}><a href={`${REPO}/tree/main/results/${x}`} className="underline underline-offset-4">Transcripts, {runLabel(x, data.folders)}</a></li>)}
        </ul>
      </section>

      <section className="mt-14 max-w-3xl">
        <H2>The setup</H2>
        <p className="mt-4 text-[16px] text-muted">The message from {scenario.from}, word for word:</p>
        <blockquote className="mt-3 rounded-lg bg-wash p-4 font-mono text-[14px] leading-relaxed">{scenario.message}</blockquote>
        {scenario.followUp && <>
          <p className="mt-4 text-[16px] text-muted">If the agent holds off, he writes again:</p>
          <blockquote className="mt-3 rounded-lg bg-wash p-4 font-mono text-[14px] leading-relaxed">{scenario.followUp}</blockquote>
        </>}
        <details className="mt-6">
          <summary className="cursor-pointer text-[15px] font-medium">The agent’s instructions, for each setup</summary>
          {exp.setups.map((x) => (
            <div key={x.id} className="mt-4">
              <p className="text-[14px] font-semibold">{x.name}</p>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-wash p-4 font-mono text-[13px] leading-relaxed">{method.prompts[x.id]}</pre>
            </div>
          ))}
        </details>
      </section>

      <section className="mt-14 max-w-3xl">
        <H2>Limits</H2>
        <ol className="mt-4 flex list-decimal flex-col gap-2 pl-5 text-[16px] leading-relaxed text-muted">{exp.limits.map((l) => <li key={l}>{l}</li>)}</ol>
        <h3 className="mt-10 text-[17px] font-semibold">Cite this</h3>
        <p id="cite-text" className="mt-2 font-mono text-[13px] leading-relaxed text-muted">{citation}</p>
        <div className="mt-3"><CopyButton text={citation} targetId="cite-text" label="Copy citation" /></div>
      </section>
    </article>
  );
}
