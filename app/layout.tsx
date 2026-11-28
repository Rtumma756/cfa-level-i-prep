import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "CFA Level I Prep — Your road to exam day",
  description:
    "CFA Level I exam guide and preparation app: journey roadmap, study plan, topic guides with 2027 weights, original practice questions, timed mock, flashcards, readiness score, exam guide and formula sheet. Client-side only — your progress stays in your browser.",
};

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('cfa-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.setAttribute('data-bs-theme',d?'dark':'light');}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
