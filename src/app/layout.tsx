import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { getSearchIndex, getSubjects } from "@/lib/content";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Quizzer — Cohort Placement & GATE Prep",
  description:
    "Daily quizzes, daily DSA challenges, structured Operating Systems and DBMS study notes, revision cards, and cohort leaderboard.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const subjects = getSubjects();
  const osSubject = subjects.find((s) => s.slug === "os");
  const dbmsSubject = subjects.find((s) => s.slug === "dbms");
  const searchItems = getSearchIndex();

  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <AppShell
          searchItems={searchItems}
          osNoteCount={osSubject?.totalNotes ?? 73}
          dbmsNoteCount={dbmsSubject?.totalNotes ?? 46}
          totalNoteCount={
            (osSubject?.totalNotes ?? 73) + (dbmsSubject?.totalNotes ?? 46)
          }
          totalQuizCount={
            (osSubject?.totalQuestions ?? 165) +
            (dbmsSubject?.totalQuestions ?? 7)
          }
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
