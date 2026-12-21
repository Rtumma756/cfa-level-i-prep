import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Exam Prep (Beta) — CFA Level I, US CPA, CISM, CISSP & Databricks",
  description:
    "Exam guide and preparation app for CFA Level I, the US CPA exam, CISM, CISSP and Databricks: journey roadmaps, study plans, bite-size lessons, original practice questions, timed mocks, flashcards, readiness scores, training-site comparisons, and the science of remembering. Client-side only — your progress stays in your browser.",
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
