import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Source_Serif_4 } from "next/font/google";
import { languageScript } from "./_lib/i18n/script";
import { LanguageProvider } from "./i18n";
import { AppShell } from "./shell";
import "./globals.css";

const sans = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const serif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["400", "600"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "KaBatas — Ano ang parusa?",
  description:
    "Gabay sa mga batas ng Pilipinas. Ilarawan ang nangyari at alamin ang posibleng parusa, ang sipi sa batas, at ang susunod mong hakbang.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fil"
      className={`${sans.variable} ${serif.variable} ${mono.variable} h-full antialiased`}
      // The language script below may change `lang` before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <AppShell>{children}</AppShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
