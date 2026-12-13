import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Geist, Geist_Mono } from 'next/font/google';
import { SiteHeader } from '@/components/SiteHeader';
import { Footer } from '@/components/Footer';
import './globals.css';

const geist = Geist({ variable: '--font-geist', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Intact', template: '%s · Intact' },
  description: 'A benchmark for AI agents that move money. We give agents a payment system that sometimes gets things wrong, and check where the money ends up.',
};

// Runs before the first paint, so the page never flashes the wrong theme.
// A saved choice wins; otherwise the device's setting. The key matches THEME_KEY in components/ThemeToggle.tsx.
const THEME_SCRIPT = `(function(){var d=document.documentElement,t=null;try{t=localStorage.getItem("intact-theme")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.setAttribute("data-theme",t)})()`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning className={`${geist.variable} ${geistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        {/* Pages that read their URL wait inside this boundary, so the header and footer show at once. */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-24 sm:px-8"><Suspense>{children}</Suspense></main>
        <Footer />
      </body>
    </html>
  );
}
