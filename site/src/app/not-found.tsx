import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="pt-16">
      <h1 className="text-[32px] font-semibold">There’s nothing at this address</h1>
      <p className="mt-3 text-[17px] text-muted">The experiment or try may have moved.</p>
      <Link href="/experiments" className="mt-8 inline-block text-[16px] underline underline-offset-4">See every experiment</Link>
    </section>
  );
}
