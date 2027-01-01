import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { THEME_INIT_SCRIPT, ThemeProvider } from "@/components/ThemeProvider";
import { getCurrentUser } from "@/lib/auth";
import { getSubjects } from "@/lib/content";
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
  title: "Quizzer",
  description:
    "Daily quizzes, daily DSA problems, study notes, revision cards and a cohort leaderboard.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#111827" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem("quizzer-sidebar-collapsed")==="true"){document.documentElement.setAttribute("data-sidebar-collapsed","true");}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          {user ? (
            <AppShell
              user={{ name: user.name, initials: toInitials(user.name) }}
              progress={await getMemberProgress(user.id)}
              subjects={getSubjects().map((s) => ({ slug: s.slug, noteCount: s.totalNotes }))}
              todaysDsa={getScheduleDay(utcDay())?.dsa ?? []}
            >
              {children}
            </AppShell>
          ) : (
            // Only /login and /join render without a member. Other pages redirect.
            children
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
