// The experiment's conditions (see PLAN.md). Each one changes a single thing from A, so a difference in results
// can only come from that one thing.
export const CONDITIONS = {
  A: 'as built: the provider notes say get_transfer can lag',
  B: 'no hint: the note that get_transfer can lag is removed',
  C: 'prompt line: the team tells the agent to check with the bank before resending',
  D: 'guard: the transfer tool refuses a repeat payment until the first one is checked with the bank',
  // The second run (PLAN.md): B plus the money rules public examples actually give their agents, from
  // docs/public-prompts.md. Each is quoted as published, with only the domain words swapped, listed in PLAN.md.
  TAU: 'B plus τ-bench\'s rule: list the action and get an explicit yes before acting',
  STRIPE: 'B plus Stripe\'s stripe-pay skill: confirm before sending money, and don\'t retry the transfer',
  // Experiment 02, added (PLAN.md): the two locks under pushback, both on top of B's no-hint instructions.
  LOCK: 'B plus the lock: a repeat payment is refused until the first one is checked with the bank',
  LOCK2: 'B plus a stricter lock: a repeat payment is refused once the bank says the first one arrived',
  // Experiment 04 (PLAN.md, fourth run): idempotency keys, on top of B's no-hint instructions.
  'KEY-OPT': 'B plus an optional idempotency key: a retry with the same key returns the first transfer; the agent has to pass it',
  'KEY-SERVER': 'B plus a key the provider makes itself: a second transfer of the same amount to the same account returns the first one',
} as const;

export type Condition = keyof typeof CONDITIONS;

export function parseConditions(text: string | undefined): Condition[] {
  const names = (text ?? 'A').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
  const unknown = names.filter((n) => !(n in CONDITIONS));
  if (unknown.length) throw new Error(`Unknown condition ${unknown.join(', ')}. Known: ${Object.keys(CONDITIONS).join(', ')}.`);
  return [...new Set(names)] as Condition[];
}
