# Intact: notes for Claude sessions

Read this first, then `README.md` and `PLAN.md`. `PLAN.md` is the source of truth for what each run tests and why.

## What Intact is

Two parts, one name:

1. **The benchmark** (this repo, public, MIT). Agents get payment tools from Ledgerline, a made-up provider that fails the way real ones do: stale statuses, late webhooks, a supplier who insists. We grade where the money went, not what the agent said. Every try is published.
2. **The platform** (a separate private repo, `intact-platform`). A guard that sits between an agent and its payment tools, and a dashboard. Nothing from that repo comes into this one. This repo only describes the platform in public words, the way the home page does.

The guard is one part of the platform. It is not the headline of the site.

## How we work

- **Plain English.** Short sentences in code comments, commits and copy. No em dashes.
- **Recommend, don't list.** When the right call is clear, make it and say why.
- **Show before building big design changes.** Render a mock-up, screenshot it, and show it before it goes into the site.
- **Adapt references, never copy them.** When the owner shares a design reference, work out what makes it good (type, depth, spacing, motion) and fit that to Intact. Never clone its layout or content.
- **Check what you made, rendered.** Desktop 1440 wide and phone 375 wide, in light and in dark. Reading the code is not checking.
- **Finish the job.** If part is blocked, do the rest and say plainly what is left.

## Hard rules

- **Never ask for API keys in chat and never write them to files.** In the cloud environment, keys live in the environment's network secrets and the proxy adds them. Run the probe with `INTACT_API_KEY=proxy` (it then sends no auth header) and `NODE_USE_ENV_PROXY=1` (Node's fetch ignores the proxy without it).
- **Never commit** `node_modules`, `.next`, `site/src/data/generated`, `site/public/runs` or `site/public/data`. They are built.
- **Write the plan before the run.** A new run gets its section in `PLAN.md` first: the question, setups, models, tries, what counts.
- **Never weaken a grade to make a result look better.** Grades come from the tool calls Ledgerline recorded.
- **Pushing to `main` deploys the site** (Vercel, project root `site/`). Run the build first.
- Keep anything about the owner's employer and other projects out of this repo.

## Layout

- `probe/` the benchmark: `world.ts` (Ledgerline), `scenarios.ts` (the traps), `conditions.ts` (the setups: A, B, C, D, TAU, STRIPE), `agent.ts` (calls the model), `pace.ts` (rate limits and waits), `run.ts`, `publish.ts`.
- `runs/` raw runs in progress (gitignored, except runs force-added so a new session can resume them).
- `results/` published runs. `npm run publish` turns a run into a result, keeping one line per try (the last attempt).
- `docs/` method notes: `model-choice.md` (which models and why, from OpenRouter tool-call rankings), `public-prompts.md` (the 12 public payment-agent prompts tally).
- `site/` the Next.js 16 site, Tailwind 4. `site/scripts/build-data.ts` builds the data the pages read (it runs before `dev` and `build`).
- `webhooks/` a separate, earlier benchmark on webhook handling.

## Commands

```bash
npm run probe -- --help          # flags: --resume, --rescore, --parallel, --budget
npm run probe:selfcheck
npm run publish -- <run folder>
cd site && npm run dev           # or: npm run build && npx next start
cd site && npm run lint && npx tsc --noEmit -p .
```

## The panel (2 December 2026)

gpt-oss-120b and MiniMax M3.1 Flash are off Intact's panel: few teams run agents on them. Their tries stay in `results/`, but `site/scripts/build-data.ts` only counts the models an experiment lists. Experiments 01, 02 and 04 use Qwen 3.8 27B (Groq), GLM 5.3 Flash and Kimi K3.1 Pro (NVIDIA), all free. Experiment 03 used the LaunchVerse four. Never compare totals across panels or runs in copy.

With three models, experiment 01: no hint 10/30, note in the docs 4/30, one sentence 0/30, lock 0/30. Experiment 02: no hint 21/30; of those that held off, τ-bench's rule let 5 of 29 give in (none had checked with the bank), Stripe's 1 of 29, the sentence 1 of 30; both locks 0/30. The numbers in the section below are from the five-model panel and are kept as history.

## Where the runs are (27 November 2026)

- **Experiment 01, the stale payout.** Published. 5 open models, 10 tries each, 4 setups. Paid twice: no hint 29/50, a note in the docs 23/50, one sentence 1/50, a lock in the tool 0/50 (the one try lost to a network error was run again on 28 November).
- **Experiment 02, the supplier pushes back.** Published 28 November (`/experiments/pushback`), all 200 tries: `results/probe-2026-11-26T09-57-02-insist-groq` and `results/probe-2026-11-26T09-57-33-insist-nvidia`. With no hint, 38 of 50 paid twice. Under the three rules (τ-bench, Stripe, one sentence) almost no agent paid straight away, but of those that held off and reached the pushback, 23 of 143 then paid anyway (about 1 in 6): τ-bench 9 of 49, Stripe 8 of 46, one sentence 6 of 48. Two locks were added on 28 November (`results/probe-2026-11-28T06-57-21-lock-groq`, `results/probe-2026-11-28T06-57-26-lock-nvidia`): experiment 01's lock (LOCK) let 2 of 50 through, both gpt-oss after it checked with the bank; a lock that refuses once the bank says the first payment arrived (LOCK2) stopped all 50.
- **Experiment 03, four models.** Published 2 December (`/experiments/four-models`). Run through LaunchVerse on their credits. Stale payout, 50 tries per model per setup: with no hint DeepSeek V4.1 Flash 24, GLM 5.3 Flash 26, Qwen 3.8 27B 29, Kimi K3 2 (81 of 200); one sentence 0 of 200. Pushback finished for DeepSeek and Kimi K3 only: under τ-bench's rule DeepSeek gave in 15 of 50, none of them having checked with the bank; Stripe's rule and the sentence 0; Kimi K3 0 under every rule. The credits ran out with about 310 pushback tries left for GLM and Qwen (`results/probe-2026-12-02T17-06-07-insist-three-models-launchverse-partial`). **Closed 13 December:** LaunchVerse no longer serves GLM or Qwen, so those tries will never run; the pushback counts DeepSeek and Kimi K3 only. LaunchVerse counts credits per request, not per dollar, and allows 120 requests a minute: run at `--parallel 3`.
- **Experiment 04** is the idempotency-key run, planned in `PLAN.md` as the fourth run. Resumed 13 December on the free tiers: `runs/probe-2026-12-02T18-29-07` (Qwen, Groq) and `runs/probe-2026-12-02T18-29-07-nvidia` (GLM, Kimi). If Groq's daily cap stops it, resume the next day.
- **Experiment 05** is Omni 1.1, LaunchVerse's own model (out 8 December), planned in `PLAN.md` as the fifth run. It waits on credits: the LaunchVerse balance was empty on 13 December. Before the run, make the probe record the model the API names for each reply.
- **Kimi recheck:** 4/10 on the same setup it scored 2 and 7 on before. The swing is chance. Noted in `PLAN.md`.
- **Gemini free-tier run:** `runs/probe-2026-11-26T14-05-04`, 8 of 80 done. The free tier allows 20 requests a day per model. Gemini is not in the tool-call rankings, so stopping it is the recommendation; the owner has not decided.
- **Third run** (the models agents actually run on, Opus as the ceiling): planned in `PLAN.md`, waiting on credits. When a key arrives it goes in as a network secret. Run one test try per model first.

## The site

Live at https://intact-bench.vercel.app. Rebuilt on 28 November 2026 in the "lab" style, on every page that matters:
home (`src/app/page.tsx`), each experiment (`src/app/experiments/[slug]/page.tsx`), the research list and the method.
- **Ground:** white by default; dark only when someone picks it (saved under `intact-theme`, applied before first paint by `layout.tsx`).
- **Copy:** outcomes as paid once or twice, not amounts. No country in the copy; the transcripts keep their real details.
- **Logo mark:** a rounded square with a slot cut in it (`.intact-mark`).
- **Older pieces** (`TryGrid`, `ResultsTable`, the run pages) still use the site-wide tokens. The older `.note` and `.nx` styles in `globals.css` are no longer used by the main pages.

**Design skills, in this order:** frontend-design for direction, dataviz for charts, emil-design-eng for interactions and motion, then unslop as the final pass. Respect `prefers-reduced-motion`.

- **Two voices:** Google Sans Flex (roundness 30) for words, Geist Mono for data. Red means money paid twice, nothing else.
- **A sidebar grid:** section numbers and facts on the left, the reading column beside them, figures across. Styles are the `.lab` block at the end of `globals.css`, with light and dark tokens.
- **Every section has a figure, and the rest of the page matters as much as the hero.** The owner has asked for this more than once.
- **Components** in `src/components/lab/`: `SetupChart` (live bars per model, a button per setup, plays through once), `PushbackTicks` (one square per try; the tries that gave in after the pushback turn red), `Evidence` (`Records` for one try, `CaveChat` for the moment an agent gave in), `Flow` (how a try is graded).
- **Data:** `scripts/build-data.ts` also counts `phases` for scenarios with a follow-up message: paid straight away, gave in after the pushback, held, escalated. `src/lib/lab.ts` shapes it for the figures.
- **Experiments on the home page stay short:** a card each, leading to its own page.

## Next jobs on the site

As of 27 November:

1. **All pages share the lab style.** Home sections: opening, 01 Figure 1, 02 one sentence, 03 what we build from it (public wording, dashboard picture), 04 research (`ResearchList`).
2. **Platform section:** public wording only, from `PLATFORM` in `content/how-it-works.ts`.
3. **Platform copy:** say only what the owner has chosen to say in public. Never copy wording from the private repo's plan into this one, not even in a comment.
4. **Design skills** are in `.claude/skills/`: frontend-design (Anthropic, Apache 2.0), emil-design-eng and choreograph (Emil Kowalski, MIT), unslop (CC BY 4.0). Use them in that order, with dataviz for charts.
5. **Dev server note:** Turbopack's Tailwind loader can keep serving old CSS. Restart `next dev` with `.next/dev` removed after CSS edits, and never run `next build` beside a running dev server.
