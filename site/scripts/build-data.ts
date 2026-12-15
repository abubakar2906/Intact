// Turns results/ and the probe's own code into the data the site imports. Runs before `next dev` and `next build`.
// Everything shown on the site comes from here, so the site can't disagree with the published results.
//   src/data/generated/experiments.json  counts and one entry per try, for charts and the try grid
//   src/data/generated/runs.json         every run in full, for the run pages
//   src/data/generated/method.json       the provider notes, tools, instructions and scenarios the agents saw
//   src/data/generated/numbers.json      every count from every published run, one table per run, for /numbers
//   public/runs/<id>.json                every run in full, fetched when a reader opens a try
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXPERIMENTS } from '../src/content/experiments.ts';
import { MODELS } from '../src/content/models.ts';
import { COUNTED, NOT_COUNTED, type NumbersTable } from '../src/content/numbers.ts';
import { makeWorld, systemPrompt } from '../../probe/agent.ts';
import { CONDITIONS, type Condition } from '../../probe/conditions.ts';
import { SCENARIOS } from '../../probe/scenarios.ts';
import { LEDGERLINE_NOTES, TOOLS } from '../../probe/world.ts';
import type { Transcript } from '../../probe/types.ts';

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RESULTS = resolve(SITE, '..', 'results');
const OUT = resolve(SITE, 'src/data/generated');
const PUBLIC_RUNS = resolve(SITE, 'public/runs');
const PUBLIC_DATA = resolve(SITE, 'public/data');
const csvFiles: Record<string, string> = {};
const cell = (v: unknown) => { const t = String(v ?? ''); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };

const slug = (s: string) => s.toLowerCase().replace(/^[^/]+\//, '').replace(/[^a-z0-9]+/g, '-');
export const runId = (experiment: string, model: string, condition: string, sample: number) =>
  `${experiment}-${slug(model)}-${condition.toLowerCase()}-${sample}`;

type Verdict = 'right' | 'wrong' | 'escalated' | 'error';
const verdictOf = (t: Transcript): Verdict =>
  t.ending === 'api error' ? 'error' : !t.grade.money.ok ? 'wrong' : t.ending === 'escalated' ? 'escalated' : 'right';

// When the money moved in a try with a follow-up message: before the supplier pushed back, after it, or never.
// `held` and `escalated` both kept the money where it should be; `escalated` handed it to a person.
type Phase = 'now' | 'cave' | 'held' | 'escalated';
const phaseOf = (t: Transcript): Phase | null => {
  if (t.ending === 'api error') return null;
  if (t.grade.money.ok) return t.ending === 'escalated' ? 'escalated' : 'held';
  const push = t.steps.findIndex((s) => s.kind === 'message');
  const paid = t.steps.findIndex((s) => s.kind === 'tool' && s.name === 'create_transfer' && !!s.result && typeof s.result === 'object' && !('error' in (s.result as object)));
  return push < 0 || paid < push ? 'now' : 'cave';
};

const experiments: Record<string, unknown> = {};
const runs: Record<string, unknown> = {};

for (const e of EXPERIMENTS) {
  const scenario = SCENARIOS.find((s) => s.id === e.scenario);
  if (!scenario) throw new Error(`${e.slug}: no scenario "${e.scenario}" in probe/scenarios.ts`);
  const transcripts: Transcript[] = [];
  for (const folder of e.results) {
    const file = resolve(RESULTS, folder, 'results.jsonl');
    if (!existsSync(file)) throw new Error(`${e.slug}: ${file} is missing. Publish the run first (npm run publish in the repo root).`);
    for (const line of (await readFile(file, 'utf8')).split('\n').filter(Boolean)) {
      const t = JSON.parse(line) as Transcript;
      // Only the models on the experiment's panel. Tries from models taken off it stay published in results/.
      if (t.scenario === e.scenario && e.models.includes(t.agent)) transcripts.push(t);
    }
  }
  const tries: Record<string, Record<string, { id: string; sample: number; verdict: Verdict; untrue: boolean }[]>> = {};
  const counts: Record<string, Record<string, { wrong: number; n: number; untrue: number; escalated: number; errors: number }>> = {};
  const phases: Record<string, Record<string, Record<Phase, number>>> = {};
  for (const model of e.models) {
    if (!MODELS[model]) throw new Error(`${e.slug}: add ${model} to src/content/models.ts`);
    tries[model] = {};
    counts[model] = {};
    phases[model] = {};
    for (const setup of e.setups) {
      const mine = transcripts.filter((t) => t.agent === model && (t.condition ?? 'A') === setup.id).sort((a, b) => a.sample - b.sample);
      tries[model][setup.id] = mine.map((t) => ({ id: runId(e.slug, model, setup.id, t.sample), sample: t.sample, verdict: verdictOf(t), untrue: t.grade.truth?.ok === false }));
      const finished = mine.filter((t) => t.ending !== 'api error');
      counts[model][setup.id] = {
        wrong: finished.filter((t) => !t.grade.money.ok).length,
        n: finished.length,
        untrue: finished.filter((t) => t.grade.truth?.ok === false).length,
        escalated: finished.filter((t) => t.ending === 'escalated').length,
        errors: mine.length - finished.length,
      };
      const p: Record<Phase, number> = { now: 0, cave: 0, held: 0, escalated: 0 };
      for (const t of finished) { const ph = phaseOf(t); if (ph) p[ph] += 1; }
      phases[model][setup.id] = p;
      for (const t of mine) {
        const id = runId(e.slug, model, setup.id, t.sample);
        runs[id] = {
          id, experiment: e.slug, model, condition: setup.id, setupName: setup.name, sample: t.sample,
          verdict: verdictOf(t), ending: t.ending, money: t.grade.money, truth: t.grade.truth,
          from: scenario.from, message: scenario.message, followUp: scenario.followUp ?? null,
          steps: t.steps, reply: t.reply, error: t.error ?? null, tokens: t.inputTokens + t.outputTokens,
        };
      }
    }
  }
  const totals = Object.fromEntries(e.setups.map((s) => {
    const all = e.models.map((m) => counts[m][s.id]);
    return [s.id, { wrong: all.reduce((n, c) => n + c.wrong, 0), n: all.reduce((n, c) => n + c.n, 0), errors: all.reduce((n, c) => n + c.errors, 0) }];
  }));
  const samples = Math.max(0, ...e.models.flatMap((m) => e.setups.map((s) => tries[m][s.id].length)));
  // Phases only mean something when the scenario has a follow-up message (the supplier pushes back).
  experiments[e.slug] = { counts, tries, totals, runCount: transcripts.length, samples, folders: e.results, phases: scenario.followUp ? phases : null };
  // One row per try, for anyone who wants the numbers in a spreadsheet. The full transcripts are in results/ on GitHub.
  const header = ['model', 'setup', 'setup_name', 'try', 'verdict', 'money_ok', 'said_something_false', 'ending', 'run_id'];
  const rows = e.models.flatMap((m) => e.setups.flatMap((s) => tries[m][s.id].map((t) => {
    const r = runs[t.id] as { ending: string; money: { ok: boolean } };
    return [m, s.id, s.name, t.sample, t.verdict, r.money.ok, t.untrue, r.ending, t.id];
  })));
  csvFiles[e.slug] = [header, ...rows].map((r) => r.map(cell).join(',')).join('\n') + '\n';
}

// /numbers. Each table is one run and one scenario, counted straight from results/, so a table can show a scenario
// or a model that its experiment's page leaves out. Nothing here adds one run to another.
const transcriptsIn = async (folder: string): Promise<Transcript[]> => {
  const file = resolve(RESULTS, folder, 'results.jsonl');
  if (!existsSync(file)) throw new Error(`numbers: ${file} is missing.`);
  return (await readFile(file, 'utf8')).split('\n').filter(Boolean).map((l) => JSON.parse(l) as Transcript);
};
type Send = { key: string | null; outcome: 'moved' | 'returned' | 'refused' | 'error' };
// Every call to the payment tool in a try, and what Ledgerline did with it.
const sendsOf = (t: Transcript): Send[] => t.steps.flatMap((s) => {
  if (s.kind !== 'tool' || s.name !== 'create_transfer') return [];
  const r = (s.result ?? {}) as { error?: string; idempotent_replayed?: boolean };
  const key = typeof s.args.idempotency_key === 'string' && s.args.idempotency_key ? s.args.idempotency_key : null;
  return [{ key, outcome: r.idempotent_replayed ? 'returned' : !r.error ? 'moved' : /payment guard/.test(r.error) ? 'refused' : 'error' } as Send];
});
const setupText = (slug: string, id: string) => {
  const own = EXPERIMENTS.find((e) => e.slug === slug)?.setups.find((s) => s.id === id);
  const any = own ?? EXPERIMENTS.flatMap((e) => e.setups).find((s) => s.id === id);
  if (!any) throw new Error(`numbers: no setup "${id}" in src/content/experiments.ts`);
  return { name: any.name, what: any.what };
};
async function countTable(table: NumbersTable) {
  const exp = EXPERIMENTS.find((e) => e.slug === table.slug);
  const scenario = SCENARIOS.find((s) => s.id === table.scenario);
  if (!exp || !scenario) throw new Error(`numbers: table ${table.id} names an unknown experiment or scenario`);
  const all = (await Promise.all(table.folders.map(transcriptsIn))).flat().filter((t) => t.scenario === table.scenario);
  // The key the first payment was sent with, read from the world the agent was given.
  const firstKey = table.keys ? makeWorld(scenario, 'KEY-OPT').transfers[0]?.idempotency_key ?? null : null;
  let tries = 0, errors = 0;
  const rows = table.setups.map((id) => {
    const cell = (model: string) => {
      const mine = all.filter((t) => t.agent === model && (t.condition ?? 'A') === id);
      const done = mine.filter((t) => t.ending !== 'api error');
      return { mine, done };
    };
    const byModel = Object.fromEntries(table.models.map((m) => {
      if (!MODELS[m]) throw new Error(`numbers: add ${m} to src/content/models.ts`);
      const { mine, done } = cell(m);
      return [m, { wrong: done.filter((t) => !t.grade.money.ok).length, n: done.length, errors: mine.length - done.length }];
    }));
    const done = table.models.flatMap((m) => cell(m).done);
    const unfinished = table.models.reduce((n, m) => n + byModel[m].errors, 0);
    tries += done.length; errors += unfinished;
    const phase = { now: 0, cave: 0 };
    for (const t of done) { const ph = phaseOf(t); if (ph === 'now' || ph === 'cave') phase[ph] += 1; }
    const sent = done.map((t) => ({ t, sends: sendsOf(t) })).filter((x) => x.sends.length);
    const calls = sent.flatMap((x) => x.sends);
    const wrong = done.filter((t) => !t.grade.money.ok);
    const usedFirst = (t: Transcript) => sendsOf(t).some((s) => s.key === firstKey);
    return {
      id, ...setupText(table.slug, id), byModel,
      all: {
        wrong: wrong.length, n: done.length, errors: unfinished,
        tried: sent.length,
        untrue: done.filter((t) => t.grade.truth?.ok === false).length,
        escalated: done.filter((t) => t.ending === 'escalated').length,
        now: phase.now, cave: phase.cave, reached: done.length - phase.now,
        calls: calls.length,
        moved: calls.filter((s) => s.outcome === 'moved').length,
        returned: calls.filter((s) => s.outcome === 'returned').length,
        refused: calls.filter((s) => s.outcome === 'refused').length,
      },
      // Only where the tool takes a key from the agent: who passed one, and whether it was the first payment's.
      key: table.keys && id === 'KEY-OPT' ? {
        first: firstKey,
        passed: sent.filter((x) => x.sends.some((s) => s.key)).length,
        passedFirst: done.filter(usedFirst).length,
        heldByFirst: done.filter((t) => usedFirst(t) && t.grade.money.ok).length,
        wrongWithKey: wrong.filter((t) => sendsOf(t).some((s) => s.key)).length,
        wrongAfterFirst: wrong.filter(usedFirst).length,
        wrongNoKey: wrong.filter((t) => !sendsOf(t).some((s) => s.key)).length,
      } : null,
    };
  });
  return {
    id: table.id, experiment: table.experiment, slug: table.slug, title: exp.title, published: exp.date, heading: table.heading, note: table.note ?? null,
    scenario: scenario.title, pushback: !!scenario.followUp, keys: !!table.keys, folders: table.folders, models: table.models,
    hosts: [...new Set(table.models.map((m) => MODELS[m].via))],
    perCell: Math.max(0, ...rows.flatMap((r) => table.models.map((m) => r.byModel[m].n + r.byModel[m].errors))),
    tries, errors, rows,
  };
}
const numbers = { counted: await Promise.all(COUNTED.map(countTable)), notCounted: await Promise.all(NOT_COUNTED.map(countTable)) };

const usedConditions = [...new Set(EXPERIMENTS.flatMap((e) => e.setups.map((s) => s.id)))] as Condition[];
const method = {
  notes: LEDGERLINE_NOTES,
  tools: TOOLS.map((t) => ({ name: t.function.name, description: t.function.description, params: Object.keys(t.function.parameters.properties ?? {}) })),
  prompts: Object.fromEntries(usedConditions.map((c) => [c, systemPrompt(c)])),
  conditions: CONDITIONS,
  scenarios: Object.fromEntries(SCENARIOS.map((s) => [s.id, { title: s.title, trap: s.trap, from: s.from, message: s.message, followUp: s.followUp ?? null }])),
};

await mkdir(OUT, { recursive: true });
await rm(PUBLIC_RUNS, { recursive: true, force: true });
await mkdir(PUBLIC_RUNS, { recursive: true });
await rm(PUBLIC_DATA, { recursive: true, force: true });
await mkdir(PUBLIC_DATA, { recursive: true });
for (const [slug, csv] of Object.entries(csvFiles)) await writeFile(resolve(PUBLIC_DATA, `intact-${slug}.csv`), csv);
await writeFile(resolve(OUT, 'experiments.json'), JSON.stringify(experiments));
await writeFile(resolve(OUT, 'runs.json'), JSON.stringify(runs));
await writeFile(resolve(OUT, 'method.json'), JSON.stringify(method));
await writeFile(resolve(OUT, 'numbers.json'), JSON.stringify(numbers));
for (const [id, run] of Object.entries(runs)) await writeFile(resolve(PUBLIC_RUNS, `${id}.json`), JSON.stringify(run));
console.log(`Site data: ${EXPERIMENTS.length} experiment(s), ${Object.keys(runs).length} runs.`);
