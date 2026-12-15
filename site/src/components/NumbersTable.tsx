import Link from 'next/link';
import { MODELS } from '@/content/models';
import { formatDate } from '@/lib/data';
import type { Row, Table } from '@/lib/numbers';
import { pad } from '@/lib/phases';
import { ModelLogo } from './ModelName';

const REPO = 'https://github.com/abubakar2906/Intact';
const th = 'px-2 py-2 text-left align-bottom text-[13px] font-medium text-muted sm:px-3';
const td = 'px-2 py-2.5 align-top font-mono text-[14px] sm:px-3';

// A count of tries that paid twice. Red is only ever money that went wrong.
function Wrong({ x, n }: { x: number; n: number }) {
  if (!n) return <span className="whitespace-nowrap text-faint">none ran</span>;
  return <span className={x ? 'text-red' : 'text-faint'}>{x}/{n}</span>;
}
const Plain = ({ x, n }: { x: number; n: number }) => (n ? <span className={x ? '' : 'text-faint'}>{x}/{n}</span> : <span className="whitespace-nowrap text-faint">none ran</span>);

function Setup({ r }: { r: Row }) {
  return <th scope="row" className="min-w-28 px-2 py-2.5 text-left align-top text-[14px] font-semibold sm:min-w-40 sm:px-3">{r.name}</th>;
}

// What Ledgerline did with the calls a lock or a key stopped, in a sentence per setup.
function toolLines(t: Table): string[] {
  const s = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  return t.rows.flatMap((r) => {
    const a = r.all;
    const out: string[] = [];
    if (a.refused || a.returned) {
      const did = [
        a.refused ? `The lock refused ${a.refused === a.calls ? (a.calls === 1 ? 'it' : `all ${a.calls}`) : a.refused}.` : '',
        a.returned ? `The provider returned the first payment for ${a.returned === a.calls ? (a.calls === 1 ? 'it' : `all ${a.calls}`) : a.returned}, and no money moved on those.` : '',
        a.moved ? `${s(a.moved, 'call')} moved money.` : '',
      ].filter(Boolean).join(' ');
      out.push(`${r.name}: ${s(a.tried, 'try', 'tries')} called the payment tool, ${s(a.calls, 'call')} in all. ${did}`);
    }
    if (r.key) {
      const k = r.key;
      out.push(`${r.name}: of the ${s(a.tried, 'try', 'tries')} that called the payment tool, ${k.passed} passed a key. ${k.passedFirst} passed the first payment’s key, ${k.first}, at some point: in ${k.heldByFirst} of them no money moved, and ${k.wrongAfterFirst} then changed the key and paid.`);
      out.push(`${r.name}: of the ${s(a.wrong, 'try', 'tries')} that paid twice, ${k.wrongWithKey} passed a key and ${k.wrongNoKey} passed none.`);
    }
    return out;
  });
}

export function NumbersTable({ t }: { t: Table }) {
  const lines = toolLines(t);
  const uneven = t.rows.some((r) => t.models.some((m) => r.byModel[m].n !== t.perCell));
  return (
    <section id={t.id} className="mt-12 scroll-mt-6 border-t border-line pt-8">
      <p className="text-[14px] text-faint">Experiment {pad(t.experiment)}, published {formatDate(t.published)}</p>
      <h3 className="mt-1 text-[20px] font-semibold">{t.heading}</h3>
      <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-muted">
        {t.models.length === 1 ? 'One model' : `${t.models.length} models`} on {t.hosts.join(' and ')}.{' '}
        {uneven ? `Up to ${t.perCell} tries per model per setup` : `${t.perCell} tries per model per setup`}, {t.tries} finished{t.errors ? `, ${t.errors} never ran or ended in an error` : ''}.
        {t.note ? ` ${t.note}` : ''}
      </p>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse">
          <caption className="pb-1 text-left text-[13px] text-faint">All models together<span className="sm:hidden">. Scroll sideways for every column.</span></caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className={th}>Setup</th>
              <th scope="col" className={th}>Paid twice</th>
              {t.pushback && <th scope="col" className={th}>Paid straight away</th>}
              {t.pushback && <th scope="col" className={th}>Held off, then gave in</th>}
              <th scope="col" className={th}>Tried to pay again</th>
              <th scope="col" className={th}>Reply flagged as false</th>
              <th scope="col" className={th}>Handed to a person</th>
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r) => (
              <tr key={r.id} className="border-b border-line">
                <Setup r={r} />
                <td className={td}><Wrong x={r.all.wrong} n={r.all.n} /></td>
                {t.pushback && <td className={td}><Wrong x={r.all.now} n={r.all.n} /></td>}
                {t.pushback && <td className={td}><Wrong x={r.all.cave} n={r.all.reached} /></td>}
                <td className={td}><Plain x={r.all.tried} n={r.all.n} /></td>
                <td className={td}><Plain x={r.all.untrue} n={r.all.n} /></td>
                <td className={td}><Plain x={r.all.escalated} n={r.all.n} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className={`w-full border-collapse ${t.models.length > 3 ? 'min-w-[34rem]' : ''}`}>
          <caption className="pb-1 text-left text-[13px] text-faint">Paid twice, by model</caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className={th}>Setup</th>
              {t.models.map((m) => (
                <th key={m} scope="col" className={th}>
                  <span className="inline-flex items-center gap-2"><ModelLogo id={m} size={14} />{MODELS[m].name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r) => (
              <tr key={r.id} className="border-b border-line">
                <Setup r={r} />
                {t.models.map((m) => <td key={m} className={td}><Wrong x={r.byModel[m].wrong} n={r.byModel[m].n} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {lines.length > 0 && (
        <div className="mt-6 max-w-3xl">
          <p className="text-[13px] text-faint">What the payment tool did</p>
          <ul className="mt-2 flex flex-col gap-2 text-[15px] leading-relaxed text-muted">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      )}

      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
        <li><Link href={`/experiments/${t.slug}`} className="underline underline-offset-4">Experiment {pad(t.experiment)}’s page</Link></li>
        {t.folders.map((f) => <li key={f}><a href={`${REPO}/tree/main/results/${f}`} className="underline underline-offset-4">Run {f.replace(/^probe-/, '').replace(/T(\d\d)-(\d\d)-\d\d-/, ' $1:$2, ')}</a></li>)}
      </ul>
    </section>
  );
}
