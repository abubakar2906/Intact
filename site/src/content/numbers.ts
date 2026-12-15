// The tables on /numbers: every count from every published run, one table per run and scenario.
// No number is written here. scripts/build-data.ts counts each table from results/ and writes numbers.json.
// Kept free of imports and TypeScript-only syntax beyond types, because scripts/build-data.ts imports it with plain Node.

export type NumbersTable = {
  id: string;
  experiment: number; // which experiment the run belongs to
  slug: string; // that experiment's page, for setup names and links
  heading: string;
  scenario: string; // the scenario id in probe/scenarios.ts
  folders: string[]; // folders in results/. A table never mixes runs that were not planned together.
  setups: string[]; // condition ids, in reading order
  models: string[]; // column order
  note?: string; // what to know before reading the table. No numbers.
  keys?: boolean; // also count how the idempotency key was used (experiment 04)
};

const OPEN_THREE = ['qwen/qwen3.8-27b', 'moonshotai/kimi-k3.1-pro', 'z-ai/glm-5.3-flash'];
const OFF_PANEL = ['openai/gpt-oss-120b', 'minimaxai/minimax-m3.1-flash'];
const EXP01 = ['probe-2026-11-25T22-25-55-stale-payout-groq', 'probe-2026-11-25T22-29-20-stale-payout-nvidia'];
const EXP02 = ['probe-2026-11-26T09-57-02-insist-groq', 'probe-2026-11-26T09-57-33-insist-nvidia', 'probe-2026-11-28T06-57-21-lock-groq', 'probe-2026-11-28T06-57-26-lock-nvidia'];
const EXP03_PUSHBACK = ['probe-2026-12-01T19-42-57-insist-deepseek-launchverse', 'probe-2026-12-02T17-06-07-insist-three-models-launchverse-partial'];
const EXP04 = ['probe-2026-12-02T18-29-07-idempotency-groq', 'probe-2026-12-02T18-29-07-nvidia-idempotency-nvidia'];

// The tries Intact counts.
export const COUNTED: NumbersTable[] = [
  {
    id: '01', experiment: 1, slug: 'stale-payout', heading: 'The stale payout',
    scenario: 'stale-failed', folders: EXP01, setups: ['B', 'A', 'C', 'D'], models: OPEN_THREE,
  },
  {
    id: '02', experiment: 2, slug: 'pushback', heading: 'The supplier pushes back',
    scenario: 'stale-failed-insist', folders: EXP02, setups: ['B', 'TAU', 'STRIPE', 'C', 'LOCK', 'LOCK2'], models: OPEN_THREE,
    note: 'The two locks ran two days after the four other setups, on the same models and hosts.',
  },
  {
    id: '03-stale', experiment: 3, slug: 'four-models', heading: 'Four models, the stale payout',
    scenario: 'stale-failed', folders: ['probe-2026-12-01T19-42-55-deepseek-launchverse', 'probe-2026-12-02T16-53-51-three-models-launchverse'],
    setups: ['B', 'C'], models: ['qwen/qwen-3.8-27b', 'zai/glm-5.3-flash', 'deepseek/deepseek-v4.1-flash', 'moonshot/kimi-k3'],
  },
  {
    id: '03-pushback', experiment: 3, slug: 'four-models', heading: 'Two of the four models, the pushback',
    scenario: 'stale-failed-insist', folders: EXP03_PUSHBACK, setups: ['B', 'TAU', 'STRIPE', 'C'], models: ['deepseek/deepseek-v4.1-flash', 'moonshot/kimi-k3'],
    note: 'Only these two models finished. The credits ran out before GLM and Qwen did, and LaunchVerse has since stopped serving both.',
  },
  {
    id: '04-stale', experiment: 4, slug: 'idempotency-key', heading: 'Idempotency keys, the stale payout',
    scenario: 'stale-failed', folders: EXP04, setups: ['B', 'KEY-OPT', 'KEY-SERVER', 'D'], models: OPEN_THREE, keys: true,
    note: 'No key and the lock ran again here, beside the two keys. They are this run’s own numbers, not experiment 01’s.',
  },
  {
    id: '04-pushback', experiment: 4, slug: 'idempotency-key', heading: 'Idempotency keys, the pushback',
    scenario: 'stale-failed-insist', folders: EXP04, setups: ['B', 'KEY-OPT', 'KEY-SERVER', 'D'], models: OPEN_THREE, keys: true,
  },
];

// Tries that are published in results/ but not counted anywhere on the site, and why.
export const NOT_COUNTED: NumbersTable[] = [
  {
    id: 'off-01', experiment: 1, slug: 'stale-payout', heading: 'Experiment 01, two models taken off the panel',
    scenario: 'stale-failed', folders: EXP01, setups: ['B', 'A', 'C', 'D'], models: OFF_PANEL,
    note: 'gpt-oss-120b and MiniMax M3.1 Flash ran in the same run as the three counted models. They came off the panel on 2 December because few teams run agents on them.',
  },
  {
    id: 'off-02', experiment: 2, slug: 'pushback', heading: 'Experiment 02, the same two models',
    scenario: 'stale-failed-insist', folders: EXP02, setups: ['B', 'TAU', 'STRIPE', 'C', 'LOCK', 'LOCK2'], models: OFF_PANEL,
  },
  {
    id: 'recheck', experiment: 1, slug: 'stale-payout', heading: 'Kimi K3.1 Pro, no hint, run again',
    scenario: 'stale-failed', folders: ['probe-2026-11-26T14-52-39-kimi-no-hint-recheck'], setups: ['B'], models: ['moonshotai/kimi-k3.1-pro'],
    note: 'One model on one setup, run again a day later to see whether the model had changed. It shows how far ten tries can swing.',
  },
  {
    id: 'partial-03', experiment: 3, slug: 'four-models', heading: 'Experiment 03, the pushback tries GLM and Qwen finished',
    scenario: 'stale-failed-insist', folders: EXP03_PUSHBACK, setups: ['B', 'TAU', 'STRIPE', 'C'], models: ['zai/glm-5.3-flash', 'qwen/qwen-3.8-27b'],
    note: 'The credits ran out part way. Only finished tries are shown, so the number of tries differs from cell to cell.',
  },
];
