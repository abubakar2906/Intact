export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-5xl px-5 sm:px-8">
      <div className="flex flex-wrap justify-between gap-4 border-t border-line py-8 text-[14px] text-muted">
        <p>
          Intact, by <a href="https://x.com/kairo_v0" className="text-ink underline underline-offset-4">@kairo_v0</a>. Open source on{' '}
          <a href="https://github.com/abubakar2906/Intact" className="text-ink underline underline-offset-4">GitHub</a>.
        </p>
        <p className="text-faint">MIT licence. Model logos: LobeHub Icons, MIT.</p>
      </div>
    </footer>
  );
}
