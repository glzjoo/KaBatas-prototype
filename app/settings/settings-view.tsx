"use client";

import { langs, messages } from "../_lib/i18n/messages";
import { useLanguage } from "../i18n";
import { Check, container, h2Class, Info, page, PageHeader } from "../ui";

export function SettingsView() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className={page}>
      <div className={container}>
        <PageHeader kicker="KaBatas" title={t.settings.title} lead={t.settings.intro} />

        <section aria-labelledby="wika-title" className="mt-7 border-t border-nav-line pt-6 sm:mt-8">
          <fieldset aria-describedby="wika-body">
            <legend className="contents">
              <h2 id="wika-title" className={h2Class}>
                {t.settings.language}
              </h2>
            </legend>
            <p id="wika-body" className="mt-2 max-w-2xl text-base leading-relaxed text-nav-muted">
              {t.settings.languageBody}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
              {langs.map((id) => {
                const checked = lang === id;
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer flex-col gap-3 rounded-xl border py-5 px-4 sm:px-6 lg:px-8 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-nav-accent ${
                      checked ? "border-nav-accent bg-gold-selected" : "border-nav-line bg-nav-raised hover:border-nav-line-strong"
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
                      className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150 ${
                        checked ? "border-nav-accent bg-nav-accent text-nav-bg" : "border-nav-line-strong"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span>
                      <span lang={id} className="block text-[15px] font-bold text-nav-text">
                        {messages[id].meta.languageName}
                      </span>
                      <span className="mt-1 block text-sm leading-snug text-nav-muted">{t.settings.options[id]}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <p className="mt-6 flex max-w-none gap-3 rounded-xl border border-gold-line bg-gold-surface py-4 px-4 sm:px-6 lg:px-8 text-sm leading-relaxed text-nav-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-nav-accent" />
            {t.settings.stillFilipino}
          </p>
        </section>
      </div>
    </div>
  );
}
