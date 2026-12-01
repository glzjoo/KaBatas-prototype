"use client";

import Link from "next/link";
import { useT } from "./i18n";
import { container, page, PageHeader, primaryButton, secondaryButton } from "./ui";

export function NotFoundView() {
  const t = useT();
  return (
    <div className={page}>
      <div className={container}>
        <PageHeader kicker="404" title={t.notFound.title} lead={t.notFound.body} />
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
