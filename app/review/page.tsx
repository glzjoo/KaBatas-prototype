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
    <Suspense fallback={<p className="mx-auto w-full max-w-[1600px] flex-1 px-6 py-10 text-sm text-nav-muted md:px-10 lg:px-16">Loading…</p>}>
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
    <div className="flex-1 bg-nav-bg py-10 text-nav-text md:py-12 [&_:focus-visible]:outline-nav-accent!">
      <div className="mx-auto w-full max-w-[1600px] space-y-12 px-6 md:px-10 lg:px-16">
        <header className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-wider text-nav-accent">KaBatas · legal review</p>
          <h1 className="font-display text-[32px] font-bold leading-tight md:text-5xl">
            Please check our penalty data against the law
          </h1>
          <p className="max-w-2xl text-[15px] leading-relaxed text-nav-muted md:text-base">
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
    <section aria-labelledby={`${section.id}-title`} className="space-y-5 border-t border-nav-line pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`${section.id}-title`} className="font-display text-2xl font-bold leading-tight">
          {section.name.en} / {section.name.fil} <span className="font-mono text-sm font-normal text-nav-muted">{section.ref}</span>
        </h2>
        <span className="rounded-full border border-[#51432C] bg-[#242017] px-3 py-1 text-xs font-medium text-nav-accent">Not yet reviewed by counsel</span>
      </div>
      <p className="max-w-2xl text-[15px] leading-relaxed text-nav-muted">{section.definition.en}</p>

      {section.status === "pending-data" ? (
        <p className="rounded-xl border border-dashed border-[#777777] px-5 py-4 text-sm leading-relaxed text-nav-muted">
          No penalty data yet: we don&apos;t have the verified text of this ordinance, so the app shows no fine or penalty.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-nav-line bg-nav-hover">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-[#202020] text-xs uppercase tracking-wider text-nav-muted">
              <tr className="border-b border-nav-line">
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Provision</th>
                <th className="px-4 py-3 font-medium">Penalty</th>
                <th className="px-4 py-3 font-medium">Duration</th>
                <th className="px-4 py-3 font-medium">Barangay first?</th>
              </tr>
            </thead>
            <tbody>
              {section.rows.map((r) => (
                <tr key={r.value} className="border-b border-nav-line align-top transition-colors duration-150 last:border-0 hover:bg-[#202020]">
                  <td className="whitespace-nowrap px-4 py-3.5 font-medium text-nav-text">{r.label}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-nav-accent">{r.clause}</td>
                  <td className="px-4 py-3.5 leading-relaxed text-nav-text">{r.penaltyName}</td>
                  <td className="px-4 py-3.5 leading-relaxed text-nav-text">
                    {r.durationEn}
                    <span className="mt-0.5 block text-xs text-nav-muted">{r.durationFil}</span>
                  </td>
                  <td className="px-4 py-3.5 text-nav-muted">{r.barangayEligible ? "Yes, if same city" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(section.sources.length > 0 || section.reviewDoc) && (
        <ul className="space-y-2 text-sm">
          {section.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} className="font-semibold text-nav-accent hover:underline" target="_blank" rel="noreferrer">
                {s.title}
              </a>{" "}
              <span className="text-nav-muted">· {s.detail}</span>
            </li>
          ))}
          {section.reviewDoc && (
            <li>
              <a href={section.reviewDoc} className="font-semibold text-nav-accent hover:underline" target="_blank" rel="noreferrer">
                Our interpretations and open questions for review
              </a>
            </li>
          )}
        </ul>
      )}

      <div className="rounded-xl border border-nav-line bg-nav-hover p-5 md:p-6">
        <p className="mb-4 font-display text-lg font-bold">Your verdict on {section.name.en}</p>
        <ReviewForm offenseId={section.id} k={k} enabled={notesEnabled} />
      </div>
    </section>
  );
}
