import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { getCurrentUser } from "@/lib/auth";
import { getSearchIndex, getSubjects } from "@/lib/content";
import { utcDay } from "@/lib/day";
import { getScheduleDay } from "@/lib/schedule";
import { getMemberProgress, toInitials } from "@/lib/stats";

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
  title: "Quizzer: Cohort Placement & GATE Prep",
  description:
    "Daily quizzes, daily DSA problems, study notes, revision cards and a cohort leaderboard.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        {user ? (
          <AppShell
            user={{ name: user.name, initials: toInitials(user.name) }}
            progress={await getMemberProgress(user.id)}
            searchItems={getSearchIndex()}
            subjects={getSubjects().map((s) => ({ slug: s.slug, noteCount: s.totalNotes }))}
            todaysDsa={getScheduleDay(utcDay())?.dsa ?? []}
          >
            {children}
          </AppShell>
        ) : (
          // Only /login and /join render without a member. Other pages redirect.
          children
        )}
      </body>
    </html>
  );
}
