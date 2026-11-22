import Link from "next/link";
import { Phone, Speaker, Wallet } from "./icons";

const examples = [
  { text: "Nanakawan ako ng telepono sa jeep.", label: "Pagnanakaw", citation: "Art. 308", Icon: Phone },
  { text: "Hindi binayaran ang inutang sa akin.", label: "Estafa", citation: "Art. 315", Icon: Wallet },
  { text: "Sobrang ingay ng kapitbahay gabi-gabi.", label: "Ordinansa", citation: "Iloilo City", Icon: Speaker },
];

export function ExampleCards() {
  return (
    <section aria-labelledby="halimbawa-title">
      <h2 id="halimbawa-title" className="sr-only">
        Mga halimbawa
      </h2>
      <ul className="grid gap-4 sm:grid-cols-3">
        {examples.map(({ text, label, citation, Icon }) => (
          <li key={text}>
            <Link
              href={`/assessment?q=${encodeURIComponent(text)}`}
              className="group flex h-full gap-4 rounded-2xl border border-line bg-surface p-inset transition-colors hover:border-navy/50 sm:flex-col sm:gap-0 sm:p-card"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
                <Icon className="h-5 w-5" />
              </span>
              <span className="sm:mt-4">
                <span className="block font-semibold text-ink">{label}</span>
                <span className="mt-1 block text-sm leading-snug text-muted">{text}</span>
                <span className="mt-3 block font-mono text-xs text-subtle group-hover:text-navy">
                  {citation} →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
