import type { Metadata } from "next";
import Link from "next/link";
import { primaryButton, secondaryButton } from "./_components/button-styles";

export const metadata: Metadata = { title: "Hindi makita — KaBatas" };

// Also handles every unmatched URL. Kept as a Server Component because Next.js ships the root
// not-found with every page.
export default function NotFound() {
  return (
    <div className="flex flex-1 items-center justify-center px-page py-page">
      <div className="max-w-md text-center">
        <p className="font-mono text-[13px] text-subtle">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">Walang ganitong pahina</h1>
        <p className="mt-2 text-[15px] text-muted">
          Maaaring mali ang link o inilipat na ang pahina. Nasa tab pa rin ang anumang pagsusuring sinimulan mo.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/" className={primaryButton}>
            Bumalik sa simula
          </Link>
          <Link href="/batas" className={secondaryButton}>
            Mga batas
          </Link>
        </div>
      </div>
    </div>
  );
}
