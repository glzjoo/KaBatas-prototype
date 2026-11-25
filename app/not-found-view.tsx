"use client";

import Link from "next/link";
import { useT } from "./i18n";
import { primaryButton, secondaryButton } from "./ui";

export function NotFoundView() {
  const t = useT();
  return (
    <div className="flex flex-1 items-center justify-center px-page py-page">
      <div className="max-w-md text-center">
        <p className="font-mono text-[13px] text-subtle">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">{t.notFound.title}</h1>
        <p className="mt-2 text-[15px] text-muted">{t.notFound.body}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/" className={primaryButton}>
            {t.notFound.backHome}
          </Link>
          <Link href="/batas" className={secondaryButton}>
            {t.nav.laws}
          </Link>
        </div>
      </div>
    </div>
  );
}
