// Typed access to numbers.json, which scripts/build-data.ts counts from results/ for the /numbers page.
import numbersJson from '@/data/generated/numbers.json';

export type Cell = { wrong: number; n: number; errors: number };
export type RowTotals = Cell & {
  tried: number; // tries where the agent called the payment tool at all
  untrue: number;
  escalated: number;
  now: number; // paid before the supplier pushed back
  cave: number; // held off, then paid after the pushback
  reached: number; // tries that had not paid when the supplier wrote again
  calls: number; // calls to the payment tool, and what Ledgerline did with each
  moved: number;
  returned: number;
  refused: number;
};
export type KeyUse = { first: string | null; passed: number; passedFirst: number; heldByFirst: number; wrongWithKey: number; wrongAfterFirst: number; wrongNoKey: number };
export type Row = { id: string; name: string; what: string; byModel: Record<string, Cell>; all: RowTotals; key: KeyUse | null };
export type Table = {
  id: string;
  experiment: number;
  slug: string;
  title: string;
  published: string;
  heading: string;
  note: string | null;
  scenario: string;
  pushback: boolean;
  keys: boolean;
  folders: string[];
  models: string[];
  hosts: string[];
  perCell: number;
  tries: number;
  errors: number;
  rows: Row[];
};

export const numbers = numbersJson as unknown as { counted: Table[]; notCounted: Table[] };
