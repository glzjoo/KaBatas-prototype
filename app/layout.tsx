import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter, Montserrat } from "next/font/google";
import { languageScript } from "./_lib/i18n/script";
import { BrandIntroProvider, introScript, Preloader } from "./components/BrandIntro";
import { LanguageProvider } from "./i18n";
import { AppShell } from "./shell";
import "./globals.css";

const sans = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const display = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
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
      className={`${sans.variable} ${display.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <BrandIntroProvider>
            <AppShell>{children}</AppShell>
            <Preloader />
          </BrandIntroProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
