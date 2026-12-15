import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { reviewDocHtml } from "./docs";
import { passphraseMatches } from "./passphrase";
import { ReviewForm } from "./review-form";
import { reviewSheet, type SheetSection } from "./sheet";
import { container, eyebrow, h2Class, page, pageTop, titleClass } from "../ui";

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
    <Suspense fallback={<p className={`${container} flex-1 ${pageTop} pb-10 text-sm text-nav-muted`}>Loading…</p>}>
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
    <div className={page}>
      <div className={`${container} space-y-12`}>
        <header className="space-y-3">
          <p className={eyebrow}>KaBatas · legal review</p>
          <h1 className={titleClass}>
            Please check our penalty data against the law
          </h1>
          <p className="max-w-2xl text-[15px] leading-relaxed text-nav-muted md:text-base">
            Below is every penalty bracket the app can show, exactly as our code holds it, with the provision it
            comes from. We are asking three things: are the brackets and penalties right under RA 10951; is the
            provision on each one right; and are our interpretations (listed under each offense) fair. We are not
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
        <h2 id={`${section.id}-title`} className={h2Class}>
          {section.name.en} / {section.name.fil} <span className="font-mono text-sm font-normal text-nav-muted">{section.ref}</span>
        </h2>
        <span className="rounded-full border border-gold-line bg-gold-surface px-3 py-1 text-xs font-medium text-nav-accent">Not yet reviewed by counsel</span>
      </div>
      <p className="max-w-2xl text-[15px] leading-relaxed text-nav-muted">{section.definition.en}</p>

      {section.status === "pending-data" ? (
        <p className="max-w-none rounded-xl border border-dashed border-nav-line-strong px-4 sm:px-6 lg:px-8 py-4 text-sm leading-relaxed text-nav-muted">
          No penalty data yet: the app shows no fine or penalty for this offense.
        </p>
      ) : section.status === "not-computed" ? (
        <p className="max-w-none rounded-xl border border-dashed border-nav-line-strong px-4 sm:px-6 lg:px-8 py-4 text-sm leading-relaxed text-nav-muted">
          Not computed, by decision (7 Dec): the app asks the facts, says “Maaaring Robbery”, shows the article and its text, and refers
          the person to PAO or a lawyer. It holds no penalty, bracket table or peso threshold for robbery.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-nav-line bg-nav-hover">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="bg-nav-raised text-xs uppercase tracking-wider text-nav-muted">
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
                <tr key={r.value} className="border-b border-nav-line align-top transition-colors duration-150 last:border-0 hover:bg-nav-raised">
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

      {section.sources.length > 0 && (
        <ul className="space-y-2 text-sm">
          {section.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} className="font-semibold text-nav-accent hover:underline" target="_blank" rel="noreferrer">
                {s.title}
              </a>{" "}
              <span className="text-nav-muted">· {s.detail}</span>
            </li>
          ))}
        </ul>
      )}

      {section.reviewDoc && (
        // With no penalty table (robbery), the open questions are what the lawyer reviews: start open.
        <ReviewDoc
          path={section.reviewDoc}
          open={section.status === "not-computed"}
          title={
            section.status === "not-computed"
              ? `What to review for ${section.name.en.split(" (")[0]}: our interpretations and open questions`
              : "Our interpretations and open questions for review"
          }
        />
      )}

      <div className="rounded-xl border border-nav-line bg-nav-hover py-5 px-4 sm:px-6 lg:px-8 md:py-6">
        <p className="mb-4 font-display text-lg font-bold">Your verdict on {section.name.en}</p>
        <ReviewForm offenseId={section.id} k={k} enabled={notesEnabled} />
      </div>
    </section>
  );
}

function ReviewDoc({ path, open, title }: { path: string; open: boolean; title: string }) {
  const html = reviewDocHtml(path);
  return (
    <details open={open} className="group rounded-xl border border-nav-line bg-nav-hover">
      <summary className="cursor-pointer list-none px-4 sm:px-6 lg:px-8 py-4 font-semibold text-nav-accent hover:underline">
        {title}
        <span className="ml-2 inline-block transition-transform group-open:rotate-90" aria-hidden>
          ›
        </span>
      </summary>
      {html ? (
        <div className="review-doc border-t border-nav-line px-4 sm:px-6 lg:px-8 py-5" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <p className="max-w-none border-t border-nav-line px-4 sm:px-6 lg:px-8 py-4 text-sm text-nav-muted">This list could not be loaded. Please ask the team for {path}.</p>
      )}
    </details>
  );
}
