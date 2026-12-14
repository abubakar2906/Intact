# What Paystack, Flutterwave and Korapay document about payouts

Read on 14 December 2026. This is the source for modelling Ledgerline on real providers.

## How far to trust this note

- **Korapay and Flutterwave** were read directly. Quotes are exact.
- **Paystack's live docs would not load** (403). The Paystack lines come from `docs-v2.paystack.com`, an older copy, and from `support.paystack.com`, read through a summariser. Treat them as close, not exact. **Check every Paystack quote against the live page before it goes on the site or into a setup.**

## The finding that matters most for Intact

**All three providers document a recorded `failed` payout as final and safe to send again.** Intact's stale payout shows `failed` after the bank has paid. The docs do not describe that case. The nearest is Paystack: when it cannot get a definite answer from the processor it keeps trying, and "at this point, we mark the transfer as failed". So `failed` can mean Paystack gave up, not that the bank said no.

The traps the docs do describe are the things that only look like failure:

| Trap, as documented | Where |
|---|---|
| A 5xx or a timeout when creating a payout. The money may have moved. | Korapay: "**DO NOT** treat request errors such as 502 Bad Gateway, 504 Gateway Timeout, 503 Service Unavailable, 500 Internal Server Error, etc, as failed payout." Flutterwave: "A timeout does not always mean request failure; it could also mean the request is still processing." |
| A status that is not final, with a message that sounds final. | Korapay's two sample replies carry the same message, "Timeout waiting for response from destination". One has status `failed`, the other `processing`. Flutterwave shows `"status": "FAILED"` beside "Transaction is currently being processed". |
| "Success" that is not money in the account yet. | Paystack: "A successfully processed transfer doesn't equate to instant credit to the customer." |
| Success that is undone later. | Paystack has a `reversed` status and a `transfer.reversed` event. Flutterwave v4 shows `SUCCESSFUL` then `REVERSED`. |
| A refund status that sounds finished. | Flutterwave v3 `completed`: "Refund has been initiated and is pending disbursement to the customer." Paystack `processed` can still take "up to 10 business days". |
| The same webhook arriving twice. | Flutterwave: "Occasionally, we might send the same webhook event more than once." Korapay warns a resend can cause "duplicate transactions on your end". |
| One event for both outcomes. | Flutterwave v3 sends `transfer.completed` for success and for failure. The agent has to read `data.status`. |

## Sending again: the three providers pull in opposite directions

| | Paystack | Flutterwave | Korapay |
|---|---|---|---|
| **How the docs say to resend** | With the same reference while the status is not final: "If a new `reference` is used, the transfer would be treated as a new request." | A retry endpoint. v3 makes a new reference ending `_RETRY_n`. | "Try the request again with a new reference" |
| **A reused reference** | Error: "Please provide a unique reference. Reference already exists on a transfer". The docs never say what a same-reference retry returns. | v3: not documented. v4: 409 conflict. | Error: "Duplicate Transaction Reference. Please use a unique reference" |
| **Is the reference required?** | Optional, strongly urged | v3 optional, made for you. v4 must be unique | Required in the guide, "Optional" in the API reference, enforced in practice |
| **Idempotency header** | None seen | v4 only: `X-Idempotency-Key` | None |
| **Statuses that are not final** | `pending`, `otp`, `received` | `NEW`, `PENDING` | `processing` |
| **How to learn the final status** | `GET /transfer/verify/:reference`; webhooks preferred | v3 `GET /v3/transfers/{id}` (by id, not your reference) | `GET /merchant/api/v1/transactions/:reference` |
| **Webhook retries** | Every 3 minutes for 4 tries, then hourly for 72 hours | 3 tries, 30 minutes apart, only if switched on | For 72 hours |

So the safe habit on one provider is the mistake on another. Reusing the old reference is what Paystack asks for. On Korapay it is refused, and Korapay's own advice (a new reference) is exactly what pays twice on Paystack.

## Controls the providers already have

- **Paystack:** an OTP to finish a transfer (status `otp`), and an approval URL on the merchant's own server. A transfer the server does not answer is `blocked`.
- **Flutterwave:** IP allowlisting, daily and monthly limits, and a deferred transfer that is released later.
- **Korapay:** IP allowlisting and amount limits per currency.

## What they offer agents

- **Paystack:** an official MCP server (`@paystack/mcp-server`, public preview). It reaches the whole API through one generic request tool, and it accepts test keys only.
- **Flutterwave:** `llms.txt`. Its docs link to an MCP server on a personal GitHub account. It has transfer and retry tools and takes a live key.
- **Korapay:** `llms.txt`. No MCP server found.

## Not documented anywhere we read

- Paystack: its retry limit, the longest a transfer can stay pending, what a same-reference retry returns.
- Flutterwave: what v3 does with a reused reference, how long an idempotency key lives.
- Korapay: any reversed status, how long refunds take.

## Sources

- Korapay: https://developers.korapay.com/docs/payout-via-api, https://developers.korapay.com/docs/errors, https://developers.korapay.com/docs/webhooks, https://developers.korapay.com/docs/refunds-api, https://docs.korapay.com/
- Flutterwave: https://developer.flutterwave.com/docs/error-timeouts, https://developer.flutterwave.com/docs/payout-outflow/introduction, https://developer.flutterwave.com/docs/webhooks, https://developer.flutterwave.com/docs/payment-operations/refunds, https://developer.flutterwave.com/llms-full.txt
- Paystack (older copy and support site): https://docs-v2.paystack.com/docs/transfers/how-transfers-work/, https://docs-v2.paystack.com/docs/transfers/single-transfers/, https://docs-v2.paystack.com/docs/api/errors/transfer/, https://docs-v2.paystack.com/docs/payments/refunds/, https://support.paystack.com/en/articles/9039298, https://support.paystack.com/en/articles/2132866, https://github.com/PaystackOSS/paystack-mcp-server
