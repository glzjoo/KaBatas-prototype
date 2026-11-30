"use client";

import { langs, messages } from "../_lib/i18n/messages";
import { useLanguage } from "../i18n";
import { Check, Info } from "../ui";

export function SettingsView() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="flex-1 bg-nav-bg py-10 text-nav-text md:py-12">
      <div className="mx-auto w-full max-w-[1600px] px-6 md:px-10 lg:px-16">
        <header>
          <h1 className="font-display text-[32px] font-bold leading-tight md:text-5xl">{t.settings.title}</h1>
          <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-nav-muted">{t.settings.intro}</p>
        </header>

        <section aria-labelledby="wika-title" className="mt-10">
          <fieldset aria-describedby="wika-body">
            <legend className="contents">
              <h2 id="wika-title" className="font-display text-2xl font-bold text-nav-text">
                {t.settings.language}
              </h2>
            </legend>
            <p id="wika-body" className="mt-2 max-w-2xl text-[15px] leading-relaxed text-nav-muted">
              {t.settings.languageBody}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {langs.map((id) => {
                const checked = lang === id;
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer flex-col gap-3 rounded-xl border p-5 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-nav-accent ${
                      checked ? "border-nav-accent bg-[#27231C]" : "border-nav-line bg-[#202020] hover:border-[#777777]"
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
                        checked ? "border-nav-accent bg-nav-accent text-nav-bg" : "border-[#777777]"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span>
                      <span lang={id} className="block text-[15px] font-bold text-nav-text">
                        {messages[id].meta.languageName}
                      </span>
                      <span className="mt-1 block text-[13px] leading-snug text-nav-muted">{t.settings.options[id]}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <p className="mt-6 flex max-w-3xl gap-3 rounded-xl border border-[#51432C] bg-[#242017] p-4 text-sm leading-relaxed text-nav-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-nav-accent" />
            {t.settings.stillFilipino}
          </p>
        </section>
      </div>
    </div>
  );
}
