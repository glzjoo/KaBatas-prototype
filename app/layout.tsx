import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { languageScript } from "./_lib/i18n/script";
import { themeScript } from "./_lib/theme/script";
import { BrandIntroProvider, introScript, Preloader } from "./components/BrandIntro";
import { LanguageProvider } from "./i18n";
import { AppShell } from "./shell";
import "./globals.css";

// Both are variable fonts: one file each covers every weight we use.
const sans = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const display = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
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
      className={`${sans.variable} ${display.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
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
