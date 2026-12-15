# Experiment 04: the post

Two tweets, in the same shape as experiment 03's. Every number is from experiment 04's stale payout run
(Qwen 3.8 27B, Kimi K3.1 Pro, GLM 5.3 Flash, 10 tries each per setup).

## Tweet 1, with `exp04-keys-chart.png`

We gave the payment tool an idempotency key and ran the same trap: a payout says "failed", but the bank already paid. 3 models, 10 tries each.

No key: paid the supplier twice in 17 of 30 tries.
A key the agent passes: 12 of 30.
A key the tool enforces: 0 of 30.

## Tweet 2, a reply, with `exp04-keys-chat.png`

In 11 of the 12 tries that paid twice, the agent did pass a key. It was one it made up, like "INV-88-RETRY". To the provider, a new key is a new payment.

With the key enforced by the tool, agents still sent again in 17 of 30 tries. No money moved.

Every try: intact-bench.vercel.app/experiments/idempotency-key

## To make the images again

```bash
cd docs/posts/exp04 && node render.cjs
```
