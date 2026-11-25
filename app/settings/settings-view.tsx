"use client";

import { langs, messages } from "../_lib/i18n/messages";
import { useLanguage } from "../i18n";
import { Check, Info } from "../ui";

export function SettingsView() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="flex-1 px-page py-page">
      <div className="mx-auto w-full max-w-content">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{t.settings.title}</h1>
          <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">{t.settings.intro}</p>
        </header>

        <section aria-labelledby="wika-title" className="mt-section">
          <fieldset aria-describedby="wika-body">
            <legend className="contents">
              <h2 id="wika-title" className="text-lg font-semibold tracking-tight text-ink">
                {t.settings.language}
              </h2>
            </legend>
            <p id="wika-body" className="mt-1 max-w-2xl text-[15px] leading-relaxed text-muted">
              {t.settings.languageBody}
            </p>

            {/* Native radios: arrow keys move between options and apply them at once. */}
            <div className="mt-block grid gap-2 sm:grid-cols-3">
              {langs.map((id) => {
                const checked = lang === id;
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border bg-surface px-inset py-3 transition-colors sm:flex-col sm:gap-3 sm:p-5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-navy ${
                      checked ? "border-navy bg-navy-tint" : "border-line hover:border-line-strong"
                    }`}
                  >
                    <input
                      type="radio"
                      name="lang"
                      value={id}
                      checked={checked}
                      onChange={() => setLang(id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors sm:mt-0 ${
                        checked ? "border-navy bg-navy text-white" : "border-line-strong bg-surface"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span>
                      {/* Each language is named in itself, so it's findable whatever is selected. */}
                      <span lang={id} className="block text-[15px] font-medium text-ink">
                        {messages[id].meta.languageName}
                      </span>
                      <span className="mt-1 block text-[13px] leading-snug text-muted">{t.settings.options[id]}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <p className="mt-4 flex max-w-2xl gap-2 border-l-2 border-gold pl-3 text-[13px] leading-relaxed text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            {t.settings.stillFilipino}
          </p>
        </section>
      </div>
    </div>
  );
}
