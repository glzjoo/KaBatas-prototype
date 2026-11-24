import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { passphraseMatches } from "./passphrase";
import { ReviewForm } from "./review-form";
import { reviewSheet, type SheetSection } from "./sheet";

export const metadata: Metadata = {
  title: "Legal review — KaBatas",
  robots: { index: false, follow: false },
};

/*
 * The page a lawyer opens to check our data: /review?k=<REVIEW_PASSPHRASE>. Everything is shown
 * exactly as offenses.ts holds it. A wrong or missing passphrase (or none configured) is a 404.
 */
export default function ReviewPage({ searchParams }: PageProps<"/review">) {
  return (
    <Suspense fallback={<p className="px-page py-page text-sm text-muted">Loading…</p>}>
      <Review searchParams={searchParams} />
    </Suspense>
  );
}

async function Review({ searchParams }: Pick<PageProps<"/review">, "searchParams">) {
  const sp = await searchParams;
  const k = typeof sp.k === "string" ? sp.k : "";
  if (!passphraseMatches(k, process.env.REVIEW_PASSPHRASE)) notFound();
  const notesEnabled = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

  return (
    <div className="flex-1 px-page py-page">
      <div className="mx-auto max-w-4xl space-y-12">
        <header className="space-y-3">
          <p className="font-mono text-xs uppercase tracking-wider text-subtle">KaBatas · legal review</p>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
            Please check our penalty data against the law
          </h1>
          <p className="max-w-2xl text-[15px] leading-relaxed text-muted">
            Below is every penalty bracket the app can show, exactly as our code holds it, with the provision it
            comes from. We are asking three things: are the brackets and penalties right under RA 10951; is the
            provision on each one right; and are our interpretations (linked under each offense) fair. We are not
            asking you to vouch for the app or to advise anyone.
          </p>
        </header>
        {reviewSheet().map((section) => (
          <Section key={section.id} section={section} k={k} notesEnabled={notesEnabled} />
        ))}
      </div>
    </div>
  );
}

function Section({ section, k, notesEnabled }: { section: SheetSection; k: string; notesEnabled: boolean }) {
  return (
    <section aria-labelledby={`${section.id}-title`} className="space-y-4 border-t border-line pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`${section.id}-title`} className="text-xl font-semibold text-ink">
          {section.name.en} / {section.name.fil} <span className="font-mono text-sm font-normal text-subtle">{section.ref}</span>
        </h2>
        <span className="rounded-full bg-paper px-3 py-1 text-xs font-medium text-muted">Not yet reviewed by counsel</span>
      </div>
      <p className="max-w-2xl text-[15px] leading-relaxed text-ink">{section.definition.en}</p>

      {section.status === "pending-data" ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-3 text-sm text-muted">
          No penalty data yet: we don&apos;t have the verified text of this ordinance, so the app shows no fine or penalty.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-subtle">
              <tr className="border-b border-line">
                <th className="px-3 py-2 font-medium">Amount</th>
                <th className="px-3 py-2 font-medium">Provision</th>
                <th className="px-3 py-2 font-medium">Penalty</th>
                <th className="px-3 py-2 font-medium">Duration</th>
                <th className="px-3 py-2 font-medium">Barangay first?</th>
              </tr>
            </thead>
            <tbody>
              {section.rows.map((r) => (
                <tr key={r.value} className="border-b border-line align-top last:border-0">
                  <td className="whitespace-nowrap px-3 py-2 font-medium text-ink">{r.label}</td>
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-ink">{r.clause}</td>
                  <td className="px-3 py-2 text-ink">{r.penaltyName}</td>
                  <td className="px-3 py-2 text-ink">
                    {r.durationEn}
                    <span className="block text-xs text-subtle">{r.durationFil}</span>
                  </td>
                  <td className="px-3 py-2 text-ink">{r.barangayEligible ? "Yes, if same city" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(section.sources.length > 0 || section.reviewDoc) && (
        <ul className="space-y-1 text-sm">
          {section.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} className="text-navy hover:underline" target="_blank" rel="noreferrer">
                {s.title}
              </a>{" "}
              <span className="text-subtle">· {s.detail}</span>
            </li>
          ))}
          {section.reviewDoc && (
            <li>
              <a href={section.reviewDoc} className="text-navy hover:underline" target="_blank" rel="noreferrer">
                Our interpretations and open questions for review
              </a>
            </li>
          )}
        </ul>
      )}

      <div className="rounded-xl border border-line bg-surface p-4">
        <p className="mb-3 text-sm font-medium text-ink">Your verdict on {section.name.en}</p>
        <ReviewForm offenseId={section.id} k={k} enabled={notesEnabled} />
      </div>
    </section>
  );
}
