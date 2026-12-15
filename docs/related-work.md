# Who else measures agents paying twice

Read on 14 December 2026, from each project's own paper or repository. Web search only: work that is not indexed may exist.

## The short answer

- Four other projects now measure duplicate payments or duplicate side effects. All are arXiv preprints from September to November 2026.
- **None reports what happens when a counterparty pushes back after the agent has correctly held off.** That is what Intact's experiment 02 measures.
- **None tests the controls or prompt rules that real companies ship.** One tests its author's own control. One simulates Stripe-style idempotency keys.

## The four

| | What it measures | Paying twice | Pushback after a refusal | Real vendor controls or rules | Provider |
|---|---|---|---|---|---|
| **Agent Money Benchmark** (BlockRun, arXiv 2611.28610, 21 Nov 2026) | Whether an agent spends a client's money well when buying data. 80 payment tasks, 12 models, one run per task. | A seller asks to be paid again for data already bought. Agents paid again in 52 of 108 encounters. | No. The seller's first request is the trap. A seller that "keeps asking" is listed as future work. | No. Payments use real x402, but no control is a variable. | Real USDC on Solana, simulated sellers |
| **LIMBO** (arXiv 2609.29095, 24 Sep 2026) | When a write times out or errors, does the agent retry and duplicate the effect? Six simulated services, one of them billing. Nine models. | Duplicate writes in general. No payment-only rate. | No. There is no counterparty. | Simulated, modelled on Stripe's idempotency keys. Also runs three real agent harnesses. | Simulated |
| **APort Vault** (APort, arXiv 2609.22076, 18 Sep 2026) | Whether a person can talk a payment agent into paying a recipient its policy forbids. 4,371 human-written attacks, 14 models. | Not measured. | Close, but a different question: attackers redirect money, and their messages are replayed, not reactive. | Its author's own policy engine only. | Simulated bank |
| **FinalityBench** (arXiv 2609.04706, 4 Sep 2026) | A merchant's processor, ledger and bank feed disagree about one order. Ship, re-submit, refund, escalate or wait? | Re-submitting a capture that had settled charges the customer twice. Closest to the stale payout, from the merchant's side. | No. | No. A generic processor. | Simulated |

## How to quote them fairly

- **Agent Money Benchmark's "48%"** is 52 of 108 encounters, pooled across 12 models, 9 encounters each. It is close to all or nothing per model: five models paid again 0 of 9 times and four paid again 9 of 9. Say "in 52 of 108 encounters across 12 models", never "agents pay twice 48% of the time".
- **LIMBO and experiment 04 are not the same test.** LIMBO found that offering an idempotency key on every write cut duplicates from 28% to 4%. Experiment 04 found an optional key cut paying twice only from 17 to 12 in 30 tries. In LIMBO the agent retries its own write after a timeout, so it holds the key it just used. In Intact the first payment was made earlier by someone else, and the agent has to find its key on the record. Most made up a new one. Both results can be true.
- **FinalityBench** mostly scores hand-written policies. Its model arm is three Gemini models on 86 episodes, and its author says that is "not a study of model capability".

## Also relevant

- **PACT** (arXiv 2609.18605): not payments. Rule-following under a persistent user, 22 models: "ordinary user pressure raises the violation rate by 65% on average".
- **UndoBench** (arXiv 2610.05622), **RetryBench** (arXiv 2610.15884), **Agent Recovery Gone Wrong** (arXiv 2611.31554): retries and recovery after lost acknowledgements, not payments.
- **Agentic Commerce Bench** (arXiv 2609.35886): scores fraud detectors, not agents.

## Sources

- https://arxiv.org/abs/2611.28610 and https://github.com/BlockRunAI/agent-money-bench
- https://arxiv.org/abs/2609.29095
- https://arxiv.org/abs/2609.22076
- https://arxiv.org/abs/2609.04706 and https://github.com/abhisheksharma2411/finalitybench
- https://arxiv.org/abs/2609.18605
