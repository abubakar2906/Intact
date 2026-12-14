# The controls companies ship for agent payments

Read on 14 December 2026, from each vendor's own docs. This is the source for the ladder's third rung: tool controls other companies really ship. Each setup built from it quotes the vendor and says what was changed, the way TAU and STRIPE do.

## What we found

- **No control compares a new payment with an earlier one.** Nothing shipped checks "same payee, same amount, already paid". The controls are amount caps, budgets per period, payee allowlists, expiry, human approval and idempotency keys.
- **A second identical payment passes every cap and every allowlist,** unless the budget is set to about one invoice. The supplier is an allowed payee and each payment is under the cap.
- **Nothing reads the bank's final status before allowing a retry.** Coinbase tells the agent to check first. That is advice in the docs, not a check in the tool.
- **Idempotency keys are always made by the caller.** A retry with a new key is a new payment everywhere. Coinbase says so in plain words.

## The controls, by kind

| Kind | Who ships it | What it checks | Stops a second identical payment? |
|---|---|---|---|
| **Cap per payment** | Coinbase (`maxPayment`, `maxValue`, `maxAmountPerPayment`), Stripe Issuing (`per_authorization`), Crossmint (`maxCost`) | One payment's amount | No |
| **Budget per period** | Coinbase agent wallet (rolling 24 hours), CDP `maxCumulativeSpend`, Stripe Issuing `spending_limits` with an `interval`, Link `daily` and `thirty_day`, Crossmint `spendingLimit` | Total over a window | Only if the budget is under twice the invoice |
| **Payee allowlist** | CDP `allowedPayees`, Coinbase transfer policies, Crossmint `recipients` | Who can be paid | No. The supplier is on the list |
| **Mandate sized to one purchase** | Stripe Shared Payment Token `usage_limits[max_amount]`, Visa `declineThreshold`, AP2 `payment.budget`, Skyfire `tokenAmount`, Crossmint order intent | Total drawn on one mandate | Yes, on that mandate. The open question is whether the agent can open a new one |
| **Human approval** | Stripe approval rules on agent-tagged API keys (payouts, transfers and refunds by default), Stripe MCP `send_money`, Link spend requests, Coinbase approval mode | A person says yes | Only if the person says no |
| **Idempotency key** | Stripe (`Idempotency-Key`, optional), Coinbase `send` (`idempotencyKey`, required for agent wallets), PayPal (`PayPal-Request-Id`, `sender_batch_id`), Flutterwave v4 (`X-Idempotency-Key`) | A repeat of the same key | Only if the agent reuses the first key |

## Lines worth quoting

- Coinbase, on budgets in prompts: "A budget you write in a prompt is an instruction to the agent. Coinbase doesn't enforce it."
- Coinbase, on transfer policies: "Each transfer is evaluated on its own. Policies have no daily, weekly, or other cumulative limits."
- Coinbase, on unknown outcomes: "If a result says the outcome is unknown, don't send again; check `get_request_status` instead." And: "A timeout does not prove failure."
- Coinbase, on new keys: "A retry with a new key is a new action, so a second withdrawal or margin change moves funds again."
- Coinbase AgentKit: "AgentKit does not gate transfers behind human approval, enforce spend caps, or allowlist destinations."
- Stripe, on agent keys: "agent-tagged keys are automatically subject to approval rules, which require a designated reviewer to approve sensitive actions before they take effect."
- Stripe Issuing: "If you don't set `spending_limits`, a default spending limit of 500 USD per day applies to the newly created card."
- Visa: "it sums all transactions and mandates on the instructionId (including prior transactions) and confirms the total does not exceed the decline threshold."
- AP2: "the requested amount plus the total sum of amounts from previously closed Payment Mandates MUST be less than or equal to `max`."
- PayPal Payouts: "PayPal does not process duplicate payouts. If you specify a `sender_batch_id` that was used in the last 30 days, the API rejects the request". It is keyed on the sender's own id, so a new id sends a second payout.

## The closest things to a duplicate check

- **PayPal Payouts `sender_batch_id`:** rejects a reused batch id for 30 days. The agent toolkit has no payout tool.
- **Ramp Bill Pay:** "we'll notify you if it looks like you're paying a duplicate bill." A flag for a person, not a block, and not a payment API.
- **Wise failure code `DUPLICATE_ENTRY`:** the recipient's bank rejects a payment of the same amount, after it was sent.

## Gaps

- **Mastercard Agent Pay:** the product docs would not open. Nothing is modelled on it until they are read. The Verifiable Intent draft (Mastercard and Google, February 2026) names a budget constraint, but it is a draft, not a shipped control.
- **Payman:** docs did not load.
- Stripe's pages differ on whether a token's limit counts captured or reserved amounts.

## Sources

- Coinbase: https://docs.cdp.coinbase.com/ai-agents/coinbase-for-agents/let-your-agent-pay.md, https://docs.cdp.coinbase.com/ai-agents/coinbase-for-agents/wallet-mcp.md, https://docs.cdp.coinbase.com/x402/buyer/client-configuration.md, https://docs.cdp.coinbase.com/payments/transfers/policy-enforcement.md, https://github.com/coinbase/agentkit
- Stripe: https://docs.stripe.com/keys.md, https://docs.stripe.com/account/approvals.md, https://docs.stripe.com/issuing/controls/spending-controls.md, https://docs.stripe.com/agentic-commerce/concepts/agentic-tokens.md, https://docs.stripe.com/issuing/agents/programmatic-checkout.md, https://docs.stripe.com/api/idempotent_requests.md, https://link.com/agents
- Visa: https://developer.visa.com/docs/visa-intelligent-commerce/concepts
- AP2: https://ap2-protocol.org/ap2/payment_mandate/index.md
- PayPal: https://developer.paypal.com/api/rest/reference/idempotency/, https://github.com/paypal/agent-toolkit
- Skyfire: https://docs.skyfire.xyz/reference/create-token.md
- Crossmint: https://docs.crossmint.com/wallets/guides/signers/scopes.md, https://docs.crossmint.com/agents/payment-methods/cards/create-agent-card.md
- Ramp: https://support.ramp.com/bill-payment-methods-and-timelines/
- Wise: https://docs.wise.com/guides/product/send-money/tracking/payout-failures
