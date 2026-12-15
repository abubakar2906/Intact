import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
      <Link href="/" className="flex items-center gap-2 text-[18px] font-semibold tracking-tight"><span className="intact-mark" aria-hidden />Intact</Link>
      <nav className="flex items-center gap-5 text-[15px] text-muted">
        <Link href="/experiments" className="hover:text-ink">Experiments</Link>
        <Link href="/numbers" className="hidden hover:text-ink sm:inline">Numbers</Link>
        <Link href="/method" className="hover:text-ink">Method</Link>
        <a href="https://github.com/abubakar2906/Intact" className="hidden hover:text-ink sm:inline">GitHub</a>
        <ThemeToggle />
      </nav>
    </header>
  );
}
