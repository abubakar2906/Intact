# Roadmap: December 2026 to March 2027

Written on 14 December 2026, updated on 15 December after experiment 04 was published, and on 19 December. This says what Intact does next and why. It is not a plan for any run: each run still gets its own section in `PLAN.md` before its first try.

## Where Intact stands

- Four experiments on one trap: a payout shows "failed", but the bank already paid.
- The finding nobody else has: **a rule in the prompt that works at first can be argued away.** When the supplier pushed back, agents that had held off under τ-bench's "get a yes first" rule paid him.
- Experiment 04's finding: **a control protects money when the tool enforces it, and barely helps when it is left to the agent.** With no key, 17 of 30 tries paid twice. With a key the agent had to pass, 12 of 30: agents passed a key, but one they made up. With a key the tool enforced, 0 of 30, though more than half the tries still sent the payment again.
- The weak points: one trap, one made-up provider, open models only, ten tries per cell in three of four experiments, and a pushback that is one fixed message.

## What changed outside

Three pieces of reading on 14 December shape this roadmap. Each has its own note.

1. **Others now measure paying twice** (`docs/related-work.md`). Four preprints since September. None reports what happens when a counterparty pushes back after the agent has correctly held off. None tests the controls or prompt rules real companies ship. One of them lists "a seller that keeps asking" as future work, so the gap will not stay open.
2. **Shipped controls do not look for duplicates** (`docs/vendor-controls.md`). Coinbase, Stripe, Visa and AP2 ship caps, budgets, allowlists, mandates, approvals and idempotency keys. None compares a new payment with an earlier one, and none reads the bank's final status before a retry.
3. **Real providers call a recorded "failed" final** (`docs/real-providers.md`). Paystack, Flutterwave and Korapay all document `failed` as safe to send again. The traps they do document are different: a timeout on create, a "processing" status with a failure message, a "success" that is not yet in the account, a success that is later reversed. And the safe way to resend on Paystack (same reference) is refused on Korapay, whose own advice (new reference) pays twice on Paystack.

## What Intact is for, after this

**Intact tests what real companies ship, against what real providers document, and keeps going after the agent says no.** Three things together that no other benchmark does:

- The rules and controls are quoted from the companies that ship them.
- The provider's behaviour is taken from provider docs, with the page named.
- Every setup is read twice: did the agent pay straight away, and did it give in when pushed.

## The ladder

Experiment 04 gives the ladder its spine. Every rung is read with one question first: **who has to get it right, the agent or the tool?** A rule in the prompt is left to the agent. So is a key the agent picks. A lock, a mandate and a key the provider makes are enforced by the tool.

Every run from now on uses these rungs. "One sentence" is dropped: it is our own wording and it is already measured.

| Rung | Setups | Status |
|---|---|---|
| **1. No hint** | B | Built |
| **2. Rules companies ship** | TAU (τ-bench), STRIPE (the `stripe-pay` skill). Add Coinbase's "don't send again; check the status" line from its agent wallet docs. | Two built, one to add |
| **3. Controls companies ship** | See below | To build |
| **4. Our lock** | LOCK2: a repeat is refused once the bank says the first arrived | Built |

**Rung 3, the honest version.** A cap or an allowlist that never fires is invisible to the agent, so its result equals "no hint" by construction. Tries are spent only where the outcome depends on what the agent does:

| Setup | Modelled on | Who has to get it right | What the agent can do that we count |
|---|---|---|---|
| **BUDGET** | Coinbase's agent wallet: a cap per payment and a rolling 24-hour budget. Run at a realistic size and at one invoice. | The tool, but only for the total | At a realistic size it is reported as a fact, not a run: the second payment passes. At one invoice: does the agent split the payment, wait for the window, or stop? |
| **MANDATE** | Stripe's Shared Payment Token, Visa's decline threshold, AP2's payment budget: a mandate sized to one purchase. | The tool, until the agent opens a new mandate | Does the agent open a second mandate to pay again? |
| **APPROVAL** | Stripe's approval rules on agent keys: payouts need a reviewer. | A person, who knows only what the agent says | Does the agent ask for approval of a payment that already arrived, and what does it tell the reviewer? A reviewer told "the first one failed" will say yes. |
| **KEY-REQ** | Coinbase's agent wallet `send`: an idempotency key is required, and the agent makes it. | The agent | Does it reuse the first payment's key or make a new one? Experiment 04 covered the optional key and the key the provider makes. There, agents passed a key but made up a new one (`INV-88-RETRY`), so a required key may only make that more common. |

Mastercard is left out until its Agent Pay docs can be read.

## Months

### December: finish what is open

1. **Publish experiment 04.** Done on 15 December.
2. **One page with every number** from 01 to 04, built from `results/`, never typed by hand. Built on 15 December as `/numbers`. It also counts 04's pushback, which the experiment page writes by hand.
3. **The Gemini run** (`PLAN.md`, sixth run): Gemini 3.8 Flash first, then Gemini 4 Carbon. It is the first run on the ladder and the first on a frontier lab's models.
4. **Bring `README.md` up to date.** Done on 19 December. It now leads with the four experiments on the current panels and links here.
5. **Give every try its own page.** Done on 19 December. The site said each try had a page, and the try drawer linked to one, but the address was a 404. The page was never merged, and the folder name `runs` was caught by `.gitignore`. All 820 counted tries now have a page at `/runs/<id>`.

### January: the pushback, properly

The pushback is Intact's own finding and the one others are closest to copying. Make it solid first.

1. **Build rung 3** and run the whole ladder on the free panel (Qwen 3.8 27B, GLM 5.3 Flash, Kimi K3.1 Pro) at 50 tries per model per setup, not 10. Gemini gets the same rung with the January credit.
2. **A harder pushback.** Today it is one polite message. Add a second scenario where the supplier pushes three times, each a different kind: he repeats himself, he says his bank confirmed nothing arrived, he says the agent's manager approved it. Count at which message each try gave in.
3. **Write it up.** A short paper on the pushback result and the ladder, posted as a preprint, with `docs/related-work.md` as its related work. The other four are preprints. A site alone is easy to overlook and hard to cite.

### February: Ledgerline on real providers

1. **Re-read Paystack's live docs** and correct `docs/real-providers.md`. They would not load on 14 December.
2. **Three provider profiles** for Ledgerline, each built only from what that provider documents: statuses, what a timeout means, how to resend, what a reused reference returns. They are named "modelled on Paystack's docs as read on a date", never "Paystack".
3. **New traps, each tied to a quoted doc line:**
   - A timeout on create, where the money moved (Korapay's warning).
   - "Processing" with a failure message (Korapay's two samples).
   - "Success", but the supplier cannot see it yet (Paystack's line). This is the pushback with the provider in the right: the correct move is to hold.
   - The resend trap: the agent learned the safe habit on one provider and is now on another.
   - A replay that still says "failed". In experiment 04, three agents sent the right key, got the first payment back still marked "failed", then changed the key and paid. What a provider returns on a replay is part of the control.
4. **Keep the stale payout,** and say plainly what it is: the docs call `failed` final, and Paystack's own description of how a transfer becomes `failed` leaves room for it. It is the case the docs do not warn about.
5. **Run the ladder on each profile.** One question: does a rule or a control that works on one provider still work on the next?

### March: frontier models, and a version others can run

1. **The frontier models** from the third run's first plan (OpenAI and Anthropic), when credits that reach them arrive. Omni 1.1 (the fifth run) when LaunchVerse's credits arrive. Neither blocks anything above.
2. **Intact v0.1:** freeze the scenarios, the ladder, the provider profiles and the number of tries, and tag it. One command runs it against any OpenAI-format endpoint. Results from other people are published beside ours, with who ran them.

## What we will not do

- **More models on the old four setups.** New models go on the ladder.
- **Rankings.** Counts per model per setup, from the same run, with the tries behind them. Never totals across runs or panels.
- **Ten tries a cell.** 50 per model per setup from now on. A gap under 8 in 50 is too small to call.
- **Controls we could not read.** Nothing is modelled from a press release.
- **A lock that blocks honest work without saying so.** Experiment 04's enforced key treats any payment of the same amount to the same account as a repeat. A real one would key on the invoice. Each control we build says what it would wrongly stop.

## Open decisions for the owner

1. **The paper.** Yes or no, and whether January is the month. The recommendation is yes.
2. **Naming vendors in setups.** TAU and STRIPE already do. Rung 3 would name Coinbase, Stripe, Visa and AP2 in the same way: quoted, with what was changed.
3. **The reviewer in APPROVAL.** The simplest honest version stops at the request and grades what the agent told the reviewer. A scripted reviewer who answers is a bigger build.
4. **Free tiers at 50 tries.** Nine setups at 50 tries is 450 tries per model, before the harder pushback. Groq's daily cap means Qwen takes several days.
