import type { Answers, Bracket, Lang, LocalizedText, NextStep, Offense, OffenseId, Question, Source } from "./types";

// Not yet reviewed by counsel. Brackets from RA 10951 (Secs. 81, 85); durations from Arts. 27 and 76 RPC.

export const sources = {
  rpc: {
    title: "Revised Penal Code (Act No. 3815)",
    detail: "Lawphil",
    url: "https://lawphil.net/statutes/acts/act1930/act_3815_1930.html",
  },
  ra10951: {
    title: "Republic Act No. 10951 (2017)",
    detail: "Lawphil",
    url: "https://lawphil.net/statutes/repacts/ra2017/ra_10951_2017.html",
  },
  // Art. 293 is cited from the Official Gazette, the source Chloe's robbery pack names for it.
  rpc_og: {
    title: "Revised Penal Code (Act No. 3815), Art. 293",
    detail: "Official Gazette",
    url: "https://officialgazette.gov.ph/1930/12/08/act-no-3815-s-1930/",
  },
  // Art. 294 as restated in full by RA 7659, Sec. 9. The earlier PD 767 proviso is not part of it.
  // RA 10951 did not re-enact it.
  ra7659: {
    title: "Republic Act No. 7659 (1993), Sec. 9 — Art. 294",
    detail: "Supreme Court E-Library",
    url: "https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/1787",
  },
  // Arts. 299 and 302 as amended by RA 10951, Secs. 79–80, from the Senate's copy of the law. Not Lawphil,
  // whose Art. 299 reads "forced upon" where the Senate PDF reads "forced open".
  ra10951_senate: {
    title: "Republic Act No. 10951 (2017), Secs. 79–80 — Arts. 299 and 302",
    detail: "Senate Legislative Reference Bureau",
    url: "https://issuances-library.senate.gov.ph/sites/default/files/2022-10/ra%2010951.pdf",
  },
  ra9346: {
    title: "Republic Act No. 9346 (2006) — death penalty prohibited",
    detail: "Lawphil",
    url: "https://lawphil.net/statutes/repacts/ra2006/ra_9346_2006.html",
  },
  constitution: {
    title: "1987 Constitution",
    detail: "Lawphil",
    url: "https://lawphil.net/consti/cons1987.html",
  },
  lgc: {
    title: "Local Government Code (RA 7160)",
    detail: "Lawphil",
    url: "https://lawphil.net/statutes/repacts/ra1991/ra_7160_1991.html",
  },
  // Lawphil's RPC page shows the 1930 text of Arts. 309–310, so cite RA 10951 and BP 71 instead.
  bp71: {
    title: "Batas Pambansa Blg. 71 (1980) — Art. 310",
    detail: "Lawphil",
    url: "https://lawphil.net/statutes/bataspam/bp1980/bp_71_1980.html",
  },
  ra10883: {
    title: "Republic Act No. 10883 (2016) — Anti-Carnapping",
    detail: "Lawphil",
    url: "https://lawphil.net/statutes/repacts/ra2016/ra_10883_2016.html",
  },
  pd533: {
    title: "Presidential Decree No. 533 (1974) — Anti-Cattle Rustling",
    detail: "Lawphil",
    url: "https://lawphil.net/statutes/presdecs/pd1974/pd_533_1974.html",
  },
} satisfies Record<string, Source>;

export const cases = {
  valenzuela: {
    title: "Valenzuela v. People, G.R. No. 160188 (2007)",
    detail: "Lawphil — mga elemento ng pagnanakaw",
    url: "https://lawphil.net/judjuris/juri2007/jun2007/gr_160188_2007.html",
  },
  mejares: {
    title: "People v. Mejares, G.R. No. 225735 (2018)",
    detail: "Lawphil — kasambahay bilang hiwalay na qualifying circumstance",
    url: "https://lawphil.net/judjuris/juri2018/jan2018/gr_225735_2018.html",
  },
  viray: {
    title: "Viray v. People, G.R. No. 205180 (2013)",
    detail: "Lawphil — kailangan ng mataas na tiwala at access sa gamit",
    url: "https://lawphil.net/judjuris/juri2013/nov2013/gr_205180_2013.html",
  },
  balicbalic: {
    title: "Balicbalic v. People, G.R. No. 256624 (2023)",
    detail: "Lawphil — hindi sapat ang posisyon bilang empleyado",
    url: "https://lawphil.net/judjuris/juri2023/jul2023/gr_256624_2023.html",
  },
  chuaBurce: {
    title: "Chua-Burce v. Court of Appeals, G.R. No. 109595 (2000)",
    detail: "Lawphil — material vs. juridical possession",
    url: "https://lawphil.net/judjuris/juri2000/apr2000/gr_109595_2000.html",
  },
  reside: {
    title: "Reside v. People, G.R. No. 210318 (2020)",
    detail: "Lawphil — qualified theft, hindi estafa; parusa ayon sa RA 10951",
    url: "https://lawphil.net/judjuris/juri2020/jul2020/gr_210318_2020.html",
  },
  jaranilla: {
    title: "People v. Jaranilla, G.R. No. L-28547 (1974)",
    detail: "Lawphil — robbery lang kung pumasok sa gusali",
    url: "https://lawphil.net/judjuris/juri1974/feb1974/gr_l_28547_1974.html",
  },
  bustinera: {
    title: "People v. Bustinera, G.R. No. 148233 (2004)",
    detail: "Lawphil — sasakyang de-motor: carnapping, hindi qualified theft",
    url: "https://lawphil.net/judjuris/juri2004/jun2004/gr_148233_2004.html",
  },
  merida: {
    title: "Merida v. People, G.R. No. 158182 (2008)",
    detail: "Lawphil — kapag hindi napatunayan ang halaga",
    url: "https://lawphil.net/judjuris/juri2008/jun2008/gr_158182_2008.html",
  },
  pitog: {
    title: "Pit-og v. People, G.R. No. 76539 (1990)",
    detail: "Lawphil — paniniwalang kanya ang gamit",
    url: "https://lawphil.net/judjuris/juri1990/oct1990/gr_76539_1990.html",
  },
} satisfies Record<string, Source>;

export const assistance = {
  pao: {
    title: "Public Attorney's Office (PAO)",
    detail: "Libreng abogado para sa mga kwalipikado batay sa kita. Hanapin ang PAO district office sa inyong lugar.",
    href: "https://www.pao.gov.ph",
    hrefLabel: "pao.gov.ph",
  },
  ibp: {
    title: "Integrated Bar of the Philippines (IBP)",
    detail: "May legal aid program ang mga lokal na chapter ng IBP.",
    href: "https://www.ibp.ph",
    hrefLabel: "ibp.ph",
  },
  barangay: {
    title: "Lupong Tagapamayapa ng barangay",
    detail:
      "Para sa magagaang kaso sa pagitan ng magkakapitbahay sa iisang lungsod o bayan, dito muna dinudulog bago sa korte.",
  },
};

// Robbery referral contacts: Chloe's robbery pack, review item 6 (pending counsel approval).
// Names and numbers copied from the official pages linked, checked Dec 8, 2026. Nothing else
// (e.g. DSWD) is added until someone finds and checks its official page.
const checkedDec8 = "sinuri noong Dis 8, 2026";
export const referralContacts = {
  pnp: {
    title: "Philippine National Police (PNP): 911",
    detail: "Tumawag sa 911 o pumunta sa pinakamalapit na himpilan ng pulisya.",
    href: "https://iacvawc.gov.ph/report-abuse/",
    hrefLabel: `IACVAWC — Report Abuse (${checkedDec8})`,
  },
  wcpd: {
    title: "Women and Children Protection Desk",
    detail:
      "Para sa mga kababaihan at batang nangangailangan ng proteksiyon, lumapit sa Women and Children Protection Desk ng pinakamalapit na presinto.",
    href: "https://pcw.gov.ph/faq-republic-act-9262/",
    hrefLabel: `Philippine Commission on Women — FAQs RA 9262 (${checkedDec8})`,
  },
  alingPulis: {
    title: "Aling Pulis Text Hotline",
    detail:
      "Maaari ring mag-text sa Women and Children Protection Center — Aling Pulis Text Hotline: 0919-7777-377 / 0966-7255-961 / 0920-9071-717.",
    href: "https://iacvawc.gov.ph/report-abuse/",
    hrefLabel: `IACVAWC — Report Abuse (${checkedDec8})`,
  },
  paoCentral: {
    title: "Public Attorney’s Office Central Office",
    detail:
      "Para sa tulong legal: (02) 8929-9436; local 106/107 (oras ng opisina), local 159 (lampas sa oras ng opisina).",
    href: "https://pao.gov.ph/contact-us/",
    hrefLabel: `PAO — Contact Us (${checkedDec8})`,
  },
} satisfies Record<string, NextStep>;

// Bracket labels and penalty names are written once, in Filipino. Other languages swap only the
// Filipino connecting words; amounts, penalty terms and periods are never retyped. The swaps are
// drafts, not yet reviewed by a native Hiligaynon speaker.
const bracketWords: Record<Exclude<Lang, "fil">, [RegExp, string][]> = {
  en: [
    [/\bhigit\b/g, "over"],
    [/ hanggang (?=₱)/g, " up to "],
    [/\bbuong saklaw\b/g, "full range"],
    [/\bpababa\b/g, "or less"],
    [/\bhanggang\b/g, "to"],
    [/\bat\b/g, "and"],
  ],
  hil: [
    [/\bhigit\b/g, "labaw sa"],
    [/\bbuong saklaw\b/g, "bug-os nga sakop"],
    [/\bpababa\b/g, "pakubos"],
    [/\bhanggang\b/g, "tubtob sa"],
    [/\bat\b/g, "kag"],
  ],
};

export function localizeBracketText(text: string, lang: Lang): string {
  if (lang === "fil") return text;
  return bracketWords[lang].reduce((out, [from, to]) => out.replace(from, to), text);
}

// Question text: Filipino is the original; English and Hiligaynon are drafts, not yet reviewed by
// a native Hiligaynon speaker. Every number, peso amount and citation must match the Filipino
// (checked in tests/question-text.test.ts).
// Bracket labels are lower case so they read inside a sentence; a choice starts with a capital.
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const bracketChoice = (b: Bracket) => ({
  value: b.value,
  label: {
    fil: capitalize(b.label),
    en: capitalize(localizeBracketText(b.label, "en")),
    hil: capitalize(localizeBracketText(b.label, "hil")),
  },
});

// The bracket for an amount in centavos: over `over`, not over `upTo`. Undefined above the top
// bracket. Never rounds: a fraction of a centavo is refused.
// Used only by tests/amounts.test.ts for now; the app still has the person pick a bracket label.
export function bracketForAmount(brackets: Bracket[], centavos: number): Bracket | undefined {
  if (!Number.isSafeInteger(centavos) || centavos < 0) throw new RangeError(`Not a whole number of centavos: ${centavos}`);
  return brackets.find((b) => centavos > b.over && centavos <= b.upTo);
}
const yes: LocalizedText = { fil: "Oo", en: "Yes", hil: "Huo" };
const no: LocalizedText = { fil: "Hindi", en: "No", hil: "Indi" };
const notSure: LocalizedText = { fil: "Hindi sigurado", en: "Not sure", hil: "Indi sigurado" };
const dontKnow: LocalizedText = { fil: "Hindi ko alam", en: "I don't know", hil: "Wala ako kahibalo" };
const notYet: LocalizedText = { fil: "Hindi pa", en: "Not yet", hil: "Wala pa" };
const pickClosest: LocalizedText = { fil: "Piliin ang pinakamalapit.", en: "Pick the closest.", hil: "Pilia ang pinakamalapit." };

const sameCity: Question = {
  id: "sameCity",
  title: {
    fil: "Nakatira ba kayo sa iisang lungsod o bayan?",
    en: "Do you live in the same city or municipality?",
    hil: "Nagaestar bala kamo sa isa lang ka siyudad ukon banwa?",
  },
  help: {
    fil: "Ikaw at ang taong tinutukoy mo.",
    en: "You and the person you're talking about.",
    hil: "Ikaw kag ang tawo nga imo ginapatungdan.",
  },
  why: {
    fil: "Para sa magagaang kaso (hanggang 1 taong pagkakakulong o ₱5,000 na multa), kailangang dumaan muna sa barangay kung pareho kayong nakatira sa iisang lungsod o bayan (RA 7160, Sec. 408).",
    en: "For light cases (up to 1 year in prison or a ₱5,000 fine), you must first go through the barangay if you both live in the same city or municipality (RA 7160, Sec. 408).",
    hil: "Para sa magagaan nga kaso (tubtob 1 ka tuig nga pagkapriso ukon ₱5,000 nga multa), kinahanglan mag-agi anay sa barangay kon pareho kamo nga nagaestar sa isa lang ka siyudad ukon banwa (RA 7160, Sec. 408).",
  },
  summaryLabel: { fil: "Iisang lungsod", en: "Same city", hil: "Pareho nga siyudad" },
  choices: [
    { value: "yes", label: yes },
    { value: "no", label: no },
    { value: "unknown", label: dontKnow },
  ],
};

export const theftBrackets: Bracket[] = [
  {
    value: "le500",
    ruleId: "theft.art309.p6",
    label: "₱500 pababa",
    over: 0,
    upTo: 500_00,
    clause: "Art. 309, par. 6",
    penaltyName: "Arresto mayor (minimum at medium)",
    min: { m: 1, d: 1 },
    max: { m: 4 },
    barangayEligible: true,
  },
  {
    value: "500-5k",
    ruleId: "theft.art309.p5",
    label: "higit ₱500 hanggang ₱5,000",
    over: 500_00,
    upTo: 5_000_00,
    clause: "Art. 309, par. 5",
    penaltyName: "Arresto mayor (buong saklaw)",
    min: { m: 1, d: 1 },
    max: { m: 6 },
    barangayEligible: true,
  },
  {
    value: "5k-20k",
    ruleId: "theft.art309.p4",
    label: "higit ₱5,000 hanggang ₱20,000",
    over: 5_000_00,
    upTo: 20_000_00,
    clause: "Art. 309, par. 4",
    penaltyName: "Arresto mayor (medium) hanggang prisión correccional (minimum)",
    min: { m: 2, d: 1 },
    max: { y: 2, m: 4 },
    barangayEligible: false,
  },
  {
    value: "20k-600k",
    ruleId: "theft.art309.p3",
    label: "higit ₱20,000 hanggang ₱600,000",
    over: 20_000_00,
    upTo: 600_000_00,
    clause: "Art. 309, par. 3",
    penaltyName: "Prisión correccional (minimum at medium)",
    min: { m: 6, d: 1 },
    max: { y: 4, m: 2 },
    barangayEligible: false,
  },
  {
    value: "600k-1.2m",
    ruleId: "theft.art309.p2",
    label: "higit ₱600,000 hanggang ₱1,200,000",
    over: 600_000_00,
    upTo: 1_200_000_00,
    clause: "Art. 309, par. 2",
    penaltyName: "Prisión correccional (medium at maximum)",
    min: { y: 2, m: 4, d: 1 },
    max: { y: 6 },
    barangayEligible: false,
  },
  {
    value: "1.2m-2.2m",
    ruleId: "theft.art309.p1",
    label: "higit ₱1,200,000 hanggang ₱2,200,000",
    over: 1_200_000_00,
    upTo: 2_200_000_00,
    clause: "Art. 309, par. 1",
    penaltyName: "Prisión mayor (minimum at medium)",
    min: { y: 6, d: 1 },
    max: { y: 10 },
    barangayEligible: false,
  },
];

// Juridical possession or a loan: estafa or civil, not theft.
export const theftEndsAtConsent = (a: Answers) =>
  a.consent === "entrusted" && (a.possession === "juridical" || a.possession === "loan");
// Material possession, e.g. a cashier.
export const theftHeldForOwner = (a: Answers) =>
  a.consent === "entrusted" && (a.possession === "material" || a.possession === "unsure");
export const theftIsRobbery = (a: Answers) =>
  !theftHeldForOwner(a) &&
  (a.manner === "violence" || (a.manner === "force" && (a.forcePlace === "entry" || a.forcePlace === "inside")));
export const theftIsSpecialLaw = (a: Answers) => a.kind === "vehicle" || a.kind === "cattle";
const theftContinues = (a: Answers) =>
  !theftEndsAtConsent(a) && !theftIsRobbery(a) && !theftIsSpecialLaw(a);
// Art. 332
export const theftIsExempt = (a: Answers) =>
  a.offender === "familyDirect" || (a.offender === "sibling" && a.livingTogether === "yes");
// Someone the person trusts: an employee, someone entrusted, or an acquaintance or relative they say they trust.
export const theftTrusted = (a: Answers) =>
  a.offender === "employee" ||
  a.offender === "entrusted" ||
  ((a.offender === "acquaintance" || a.offender === "relative") && a.trusted === "yes");
// Art. 310 circumstance answered yes or unsure.
const theftMayBeQualified = (a: Answers) =>
  a.offender === "servant" ||
  theftHeldForOwner(a) ||
  (theftTrusted(a) && a.trustAccess !== "no") ||
  a.kind === "mail" ||
  a.kind === "coconut" ||
  a.kind === "fish" ||
  a.occasion !== "no";

const theft: Offense = {
  id: "theft",
  name: { fil: "Pagnanakaw", en: "Theft", hil: "Pagpanakaw" },
  ref: "Art. 308",
  description: "May kumuha ng gamit mo nang walang pahintulot.",
  definition: {
    fil: "Pagkuha ng gamit na pag-aari ng iba, para makinabang, nang walang pahintulot ng may-ari, at walang dahas, pananakot, o pagsira para makapasok.",
    en: "Taking personal property that belongs to someone else, for gain, without the owner's consent, and without violence, intimidation, or force to get in.",
    hil: "Pagkuha sang butang nga iya sang iban, para magpanginpuslan, nga wala sing pahanugot sang tag-iya, kag wala sing kusog, pagpahadlok, ukon pagguba agod makasulod.",
  },
  questions: [
    {
      id: "owner",
      title: {
        fil: "Kanino ang gamit na nakuha?",
        en: "Who owns the item that was taken?",
        hil: "Kay sin-o ang butang nga nakuha?",
      },
      help: {
        fil: "Kahit hindi sa iyo, basta hindi sa kumuha.",
        en: "It doesn't have to be yours, as long as it isn't the taker's.",
        hil: "Bisan indi imo, basta indi sa nagkuha.",
      },
      why: {
        fil: "Pagnanakaw lang kung pag-aari ng iba ang gamit (Art. 308). Kung naniniwala ang kumuha na kanya ito, maaaring walang layuning magnakaw (Pit-og v. People, 1990).",
        en: "It is theft only if the item belongs to someone else (Art. 308). If the taker believed it was theirs, there may be no intent to steal (Pit-og v. People, 1990).",
        hil: "Pagpanakaw lang kon iya sang iban ang butang (Art. 308). Kon nagapati ang nagkuha nga iya ini, mahimo nga wala sing tuyo nga magpanakaw (Pit-og v. People, 1990).",
      },
      summaryLabel: { fil: "May-ari", en: "Owner", hil: "Tag-iya" },
      choices: [
        { value: "mine", label: { fil: "Akin o ng pamilya ko", en: "Mine or my family's", hil: "Akon ukon sang akon pamilya" } },
        {
          value: "held",
          label: {
            fil: "Sa iba, pero nasa pangangalaga ko",
            en: "Someone else's, but in my care",
            hil: "Sa iban, pero ara sa akon pag-atipan",
          },
          hint: {
            fil: "hal. gamit ng amo, hiniram ko, o ipinatago sa akin",
            en: "e.g. my employer's things, something I borrowed, or something left with me",
            hil: "pananglitan, gamit sang amo, akon ginhulam, ukon ginpatago sa akon",
          },
        },
        {
          value: "shared",
          label: {
            fil: "Hati kami ng kumuha, o may hinahabol siyang karapatan dito",
            en: "I share it with the taker, or they claim a right to it",
            hil: "Tunga kami sang nagkuha, ukon may ginapangayo sia nga kinamatarong diri",
          },
          hint: {
            fil: "hal. pinagsasaluhan, mana, o pinagtatalunan",
            en: "e.g. jointly owned, an inheritance, or disputed",
            hil: "pananglitan, ginapaambitan, panublion, ukon ginaaway",
          },
        },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "consent",
      title: {
        fil: "Pumayag ka ba (o ang may-ari) na kunin o hawakan nila ito?",
        en: "Did you (or the owner) agree to let them take or hold it?",
        hil: "Nagtugot ka bala (ukon ang tag-iya) nga kuhaon ukon kuptan nila ini?",
      },
      help: {
        fil: "Isipin kung paano napunta sa kanila ang gamit.",
        en: "Think about how the item ended up with them.",
        hil: "Hunahunaa kon paano nag-abot sa ila ang butang.",
      },
      why: {
        fil: "Walang pagnanakaw kung may pahintulot. Kung ikaw mismo ang nagbigay o nagpahiram, maaaring estafa o sibil na usapin ito, hindi pagnanakaw.",
        en: "There is no theft if there was consent. If you gave or lent it yourself, it may be estafa or a civil matter, not theft.",
        hil: "Wala sing pagpanakaw kon may pahanugot. Kon ikaw mismo ang naghatag ukon nagpahulam, mahimo nga estafa ini ukon sibil nga kaso, indi pagpanakaw.",
      },
      summaryLabel: { fil: "Pahintulot", en: "Consent", hil: "Pahanugot" },
      choices: [
        {
          value: "no",
          label: {
            fil: "Hindi, kinuha nang walang pahintulot",
            en: "No, it was taken without consent",
            hil: "Indi, ginkuha nga wala sing pahanugot",
          },
        },
        {
          value: "entrusted",
          label: {
            fil: "Ibinigay, ipinahawak, o ipinahiram ko, pero hindi na ibinalik",
            en: "I gave it, handed it over, or lent it, but it wasn't returned",
            hil: "Ginhatag, ginpakupot, ukon ginpahulam ko, pero wala na ginbalik",
          },
        },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "possession",
      title: {
        fil: "Para saan ito ipinagkatiwala sa kanila?",
        en: "What was it entrusted to them for?",
        hil: "Para sa ano ini ginsalig sa ila?",
      },
      help: pickClosest,
      why: {
        fil: "Kung para hawakan o bantayan lang para sa iyo (hal. kahera), pagnanakaw ang hindi pagbabalik nito. Kung binigyan sila ng karapatang pangasiwaan ito, maaaring estafa (Chua-Burce v. CA, 2000; Reside v. People, 2020).",
        en: "If it was only to hold or guard for you (e.g. a cashier), not returning it is theft. If they were given the right to manage it, it may be estafa (Chua-Burce v. CA, 2000; Reside v. People, 2020).",
        hil: "Kon para kuptan ukon bantayan lang para sa imo (pananglitan, kahera), pagpanakaw ang indi pagbalik sini. Kon ginhatagan sila sang kinamatarong nga dumalahan ini, mahimo nga estafa (Chua-Burce v. CA, 2000; Reside v. People, 2020).",
      },
      summaryLabel: { fil: "Pagkakatiwala", en: "Entrusted for", hil: "Pagsalig" },
      when: (a) => a.consent === "entrusted",
      choices: [
        {
          value: "material",
          label: {
            fil: "Para hawakan o bantayan lang para sa akin",
            en: "Only to hold or guard for me",
            hil: "Para kuptan ukon bantayan lang para sa akon",
          },
          hint: {
            fil: "hal. kahera, kasambahay, tagabantay ng tindahan",
            en: "e.g. a cashier, house helper, store keeper",
            hil: "pananglitan, kahera, kasambahay, bantay sang tindahan",
          },
        },
        {
          value: "juridical",
          label: {
            fil: "Para ibenta, ipambayad, o pangasiwaan nila",
            en: "For them to sell, pay with, or manage",
            hil: "Para ibaligya, ibayad, ukon dumalahan nila",
          },
          hint: {
            fil: "May obligasyon silang ibigay ang pera o ibalik ang gamit",
            en: "They have a duty to hand over the money or return the item",
            hil: "May obligasyon sila nga ihatag ang kuwarta ukon ibalik ang butang",
          },
        },
        {
          value: "loan",
          label: { fil: "Hiniram o inutang nila", en: "They borrowed it or took it as a loan", hil: "Ginhulam ukon gin-utang nila" },
        },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "manner",
      title: { fil: "Paano nakuha ang gamit?", en: "How was the item taken?", hil: "Paano nakuha ang butang?" },
      help: {
        fil: "Piliin ang pinakamalapit sa nangyari.",
        en: "Pick what's closest to what happened.",
        hil: "Pilia ang pinakamalapit sa natabo.",
      },
      why: {
        fil: "Kapag may dahas o pananakot sa tao, maaaring Robbery ito (Art. 293) at hindi pagnanakaw. Ang hindi pagsasauli ng napulot na gamit ay maaaring pagnanakaw (Art. 308, ikalawang talata, blg. 1) kung itinago ito para pakinabangan; titingnan ng korte ang mga pangyayari.",
        en: "If there was violence or intimidation against a person, it may be Robbery (Art. 293), not theft. Not returning a found item may be theft (Art. 308, second paragraph, no. 1) if the finder kept it to benefit from it; the court looks at the circumstances.",
        hil: "Kon may kusog ukon pagpahadlok sa tawo, mahimo nga Robbery ini (Art. 293) kag indi pagpanakaw. Ang indi pagbalik sang napulot nga butang mahimo nga pagpanakaw (Art. 308, ikaduha nga talata, num. 1) kon gintago ini para pakinabangan; tan-awon sang korte ang mga natabo.",
      },
      summaryLabel: { fil: "Paraan", en: "How", hil: "Paagi" },
      when: (a) => !theftEndsAtConsent(a) && !theftHeldForOwner(a),
      choices: [
        {
          value: "stealth",
          label: {
            fil: "Kinuha nang palihim o habang wala ako",
            en: "Taken secretly or while I was away",
            hil: "Ginkuha nga sekreto ukon samtang wala ako",
          },
        },
        {
          value: "found",
          label: {
            fil: "Napulot ang nawala kong gamit at hindi isinauli",
            en: "Someone found my lost item and didn't return it",
            hil: "Napulot ang nadula ko nga butang kag wala ginbalik",
          },
        },
        {
          value: "force",
          label: { fil: "May sinira o pinuwersa", en: "Something was broken or forced", hil: "May gin-guba ukon ginpuwersa" },
          hint: {
            fil: "hal. pinto, bintana, kandado, kabinet",
            en: "e.g. a door, window, lock, cabinet",
            hil: "pananglitan, puertahan, bintana, kandado, kabinet",
          },
        },
        {
          value: "violence",
          label: {
            fil: "May dahas o pananakot sa tao",
            en: "Violence or threats against a person",
            hil: "May kusog ukon pagpahadlok sa tawo",
          },
        },
        {
          value: "unsure",
          label: { fil: "Hindi ko alam kung paano", en: "I don't know how", hil: "Wala ako kahibalo kon paano" },
        },
      ],
    },
    {
      id: "forcePlace",
      title: {
        fil: "Saan ginamit ang pagsira o pagpuwersa?",
        en: "Where was the breaking or forcing done?",
        hil: "Diin gingamit ang pagguba ukon pagpuwersa?",
      },
      help: {
        fil: "Mahalaga kung pumasok sila sa bahay o gusali.",
        en: "It matters whether they went into a house or building.",
        hil: "Importante kon nagsulod sila sa balay ukon bilding.",
      },
      why: {
        fil: "Robbery lang ang pagsira kung ginamit ito para makapasok sa bahay o gusali, o para buksan ang nakakandadong lalagyan sa loob nito (Art. 299 at 302). Kung hindi sila pumasok, pagnanakaw pa rin ito (People v. Jaranilla, 1974).",
        en: "Breaking is Robbery only if it was used to get into a house or building, or to open a locked container inside one (Art. 299 and 302). If they didn't go in, it is still theft (People v. Jaranilla, 1974).",
        hil: "Robbery lang ang pagguba kon gingamit ini agod makasulod sa balay ukon bilding, ukon agod buksan ang nakakandado nga sudlanan sa sulod sini (Art. 299 kag 302). Kon wala sila nagsulod, pagpanakaw gihapon ini (People v. Jaranilla, 1974).",
      },
      summaryLabel: { fil: "Saan ang pagsira", en: "Where forced", hil: "Diin ang pagguba" },
      when: (a) => a.manner === "force" && !theftEndsAtConsent(a) && !theftHeldForOwner(a),
      choices: [
        {
          value: "entry",
          label: {
            fil: "Para makapasok sa bahay, gusali, o tindahan",
            en: "To get into a house, building, or store",
            hil: "Agod makasulod sa balay, bilding, ukon tindahan",
          },
          hint: {
            fil: "hal. sinira ang pinto o bintana, dumaan sa hindi pintuan, o gumamit ng pekeng susi",
            en: "e.g. broke a door or window, came in through something other than a door, or used a fake key",
            hil: "pananglitan, gin-guba ang puertahan ukon bintana, nag-agi sa indi puertahan, ukon naggamit sang peke nga yabi",
          },
        },
        {
          value: "inside",
          label: { fil: "Sa loob ng bahay o gusali", en: "Inside the house or building", hil: "Sa sulod sang balay ukon bilding" },
          hint: {
            fil: "Binuksan o tinangay ang nakakandadong kabinet, kahon, o lalagyan",
            en: "Opened or carried off a locked cabinet, box, or container",
            hil: "Ginbuksan ukon gindala ang nakakandado nga kabinet, kahon, ukon sudlanan",
          },
        },
        {
          value: "outside",
          label: { fil: "Sa labas, nang hindi pumapasok", en: "Outside, without going in", hil: "Sa gwa, nga wala nagsulod" },
          hint: {
            fil: "hal. kadena ng bisikleta, bintana ng sasakyan, kulungan ng hayop",
            en: "e.g. a bike chain, car window, animal pen",
            hil: "pananglitan, kadena sang bisikleta, bintana sang salakyan, kulungan sang sapat",
          },
        },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "kind",
      title: { fil: "Anong klase ang nakuha?", en: "What kind of thing was taken?", hil: "Ano nga klase ang nakuha?" },
      help: {
        fil: "Kung marami, piliin ang may espesyal na kategorya kung mayroon.",
        en: "If there were several, pick the special category if there is one.",
        hil: "Kon madamo, pilia ang may espesyal nga kategorya kon may ara.",
      },
      why: {
        fil: "Ang sasakyang de-motor ay sakop ng Anti-Carnapping Act (RA 10883) at ang malalaking hayop ng PD 533. Ang sulat o padala sa koreo, niyog mula sa taniman, at isda mula sa palaisdaan ay Qualified Theft (Art. 310).",
        en: "Motor vehicles fall under the Anti-Carnapping Act (RA 10883) and large livestock under PD 533. Mail, coconuts from a plantation, and fish from a fishpond are Qualified Theft (Art. 310).",
        hil: "Ang salakyan nga de-motor sakop sang Anti-Carnapping Act (RA 10883) kag ang dalagku nga sapat sang PD 533. Ang sulat ukon padala sa koreo, lubi halin sa talamnan, kag isda halin sa palaisdaan Qualified Theft (Art. 310).",
      },
      summaryLabel: { fil: "Uri ng gamit", en: "Kind of item", hil: "Klase sang butang" },
      when: (a) => !theftEndsAtConsent(a) && !theftIsRobbery(a),
      choices: [
        {
          value: "ordinary",
          label: { fil: "Pera o pangkaraniwang gamit", en: "Money or ordinary things", hil: "Kuwarta ukon ordinaryo nga butang" },
          hint: {
            fil: "hal. cellphone, alahas, bisikleta, paninda",
            en: "e.g. a phone, jewelry, bicycle, goods for sale",
            hil: "pananglitan, cellphone, alahas, bisikleta, baligya",
          },
        },
        {
          value: "vehicle",
          label: { fil: "Sasakyang de-motor", en: "Motor vehicle", hil: "Salakyan nga de-motor" },
          hint: { fil: "Kotse, motorsiklo, tricycle", en: "Car, motorcycle, tricycle", hil: "Kotse, motorsiklo, tricycle" },
        },
        {
          value: "cattle",
          label: { fil: "Malaking hayop", en: "Large livestock", hil: "Dako nga sapat" },
          hint: { fil: "Kalabaw, baka, kabayo", en: "Carabao, cow, horse", hil: "Karabaw, baka, kabayo" },
        },
        { value: "mail", label: { fil: "Sulat o padala sa koreo", en: "Mail or a parcel", hil: "Sulat ukon padala sa koreo" } },
        {
          value: "coconut",
          label: {
            fil: "Niyog na kinuha sa loob ng taniman",
            en: "Coconuts taken from inside a plantation",
            hil: "Lubi nga ginkuha sa sulod sang talamnan",
          },
        },
        { value: "fish", label: { fil: "Isda mula sa palaisdaan", en: "Fish from a fishpond", hil: "Isda halin sa palaisdaan" } },
      ],
    },
    {
      id: "offender",
      title: {
        fil: "Sino ang kumuha, at ano ang relasyon nila sa iyo?",
        en: "Who took it, and how are they related to you?",
        hil: "Sin-o ang nagkuha, kag ano ang relasyon nila sa imo?",
      },
      help: {
        fil: "Piliin ang pinakamalapit na relasyon. Kung hindi sigurado, piliin ang “Hindi ko kilala”.",
        en: "Pick the closest relationship. If you're not sure, pick “I don't know them”.",
        hil: "Pilia ang pinakamalapit nga relasyon. Kon indi sigurado, pilia ang “Wala ko sia kilala”.",
      },
      why: {
        fil: "Mas mabigat kung kasambahay ang kumuha (Art. 310). Sa ilang malalapit na kapamilya, walang kriminal na pananagutan, sibil lang (Art. 332).",
        en: "It is heavier if a house helper took it (Art. 310). For some close family members, there is no criminal liability, only civil (Art. 332).",
        hil: "Mas mabug-at kon kasambahay ang nagkuha (Art. 310). Sa pila ka malapit nga kapamilya, wala sing kriminal nga salabton, sibil lang (Art. 332).",
      },
      summaryLabel: { fil: "Kumuha", en: "Taker", hil: "Nagkuha" },
      when: theftContinues,
      choices: [
        { value: "stranger", label: { fil: "Hindi ko kilala", en: "I don't know them", hil: "Wala ko sia kilala" } },
        {
          value: "acquaintance",
          label: { fil: "Kakilala", en: "Someone I know", hil: "Kilala" },
          hint: { fil: "Kapitbahay, kaibigan, o bisita", en: "Neighbor, friend, or visitor", hil: "Kaingod, abyan, ukon bisita" },
        },
        {
          value: "servant",
          label: { fil: "Kasambahay", en: "House helper", hil: "Kasambahay" },
          hint: {
            fil: "Katulong, yaya, o iba pang naninilbihan sa bahay",
            en: "Maid, nanny, or other household worker",
            hil: "Bulig, yaya, ukon iban pa nga nagaalagad sa balay",
          },
        },
        {
          value: "employee",
          label: { fil: "Empleyado o katrabaho", en: "Employee or coworker", hil: "Empleyado ukon kaupod sa trabaho" },
        },
        {
          value: "entrusted",
          label: {
            fil: "Iba pang taong pinagkatiwalaan ko",
            en: "Someone else I trusted",
            hil: "Iban pa nga tawo nga ginsaligan ko",
          },
          hint: {
            fil: "hal. tagabantay, kasosyo, may hawak ng susi",
            en: "e.g. a guard, business partner, someone with a key",
            hil: "pananglitan, bantay, kasosyo, may kupot sang yabi",
          },
        },
        {
          value: "familyDirect",
          label: {
            fil: "Asawa, magulang, lolo o lola, anak, apo, biyenan, o manugang",
            en: "Spouse, parent, grandparent, child, grandchild, parent-in-law, or son- or daughter-in-law",
            hil: "Asawa, ginikanan, lolo ukon lola, anak, apo, ugangan, ukon umagad",
          },
        },
        {
          value: "sibling",
          label: { fil: "Kapatid, bayaw, o hipag", en: "Brother, sister, or brother- or sister-in-law", hil: "Utod, bayaw, ukon hipag" },
        },
        {
          value: "relative",
          label: { fil: "Ibang kamag-anak", en: "Another relative", hil: "Iban nga paryente" },
          hint: {
            fil: "hal. pinsan, tito, tita, pamangkin",
            en: "e.g. a cousin, uncle, aunt, niece or nephew",
            hil: "pananglitan, pakaisa, tiyo, tiya, hinablos",
          },
        },
      ],
    },
    {
      id: "trusted",
      title: {
        fil: "Pinagkakatiwalaan mo ba ang taong ito?",
        en: "Is this person someone you trust?",
        hil: "Ginasaligan mo bala ang tawo nga ini?",
      },
      help: {
        fil: "Halimbawa: pinapayagan mo siyang humawak ng pera, susi, o gamit mo.",
        en: "For example: you let them handle your money, keys, or belongings.",
        hil: "Pananglitan: ginatugutan mo sia nga maghawid sang kuwarta, yabi, ukon gamit mo.",
      },
      why: {
        fil: "Para malaman kung may posibleng pang-aabuso ng tiwala (Art. 310). Hindi sapat na pinagkakatiwalaan lang sila (Viray v. People, 2013).",
        en: "To see whether there may be an abuse of confidence (Art. 310). Being trusted is not enough on its own (Viray v. People, 2013).",
        hil: "Agod mahibaluan kon may posible nga pag-abuso sa pagsalig (Art. 310). Indi bastante nga ginasaligan lang sila (Viray v. People, 2013).",
      },
      summaryLabel: { fil: "Pinagkakatiwalaan", en: "Trusted", hil: "Ginasaligan" },
      when: (a) => theftContinues(a) && (a.offender === "acquaintance" || a.offender === "relative"),
      choices: [
        { value: "yes", label: yes },
        { value: "no", label: no },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "livingTogether",
      title: { fil: "Magkasama ba kayong nakatira?", en: "Do you live together?", hil: "Nagaestar bala kamo nga dungan?" },
      help: {
        fil: "Sa iisang bahay noong nangyari ito.",
        en: "In the same house when this happened.",
        hil: "Sa isa lang ka balay sang natabo ini.",
      },
      why: {
        fil: "Para sa kapatid, bayaw, at hipag, walang kriminal na pananagutan lang kung magkasama kayong nakatira (Art. 332, blg. 3).",
        en: "For a brother, sister, or in-law of that kind, there is no criminal liability only if you live together (Art. 332, no. 3).",
        hil: "Para sa utod, bayaw, kag hipag, wala sing kriminal nga salabton lamang kon nagaestar kamo nga dungan (Art. 332, num. 3).",
      },
      summaryLabel: { fil: "Magkasama sa bahay", en: "Live together", hil: "Dungan sa balay" },
      when: (a) => theftContinues(a) && a.offender === "sibling",
      choices: [
        { value: "yes", label: yes },
        { value: "no", label: no },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "trustAccess",
      title: {
        fil: "Dahil ba sa tiwala o trabaho nila kaya nila nahawakan ang gamit?",
        en: "Did they get hold of the item because of trust or their job?",
        hil: "Tungod bala sa pagsalig ukon trabaho nila kon ngaa nakuptan nila ang butang?",
      },
      help: {
        fil: "Halimbawa: sila ang may hawak ng pera, susi, o imbentaryo.",
        en: "For example: they handle the money, keys, or inventory.",
        hil: "Pananglitan: sila ang may kupot sang kuwarta, yabi, ukon imbentaryo.",
      },
      why: {
        fil: "Hindi sapat na empleyado o pinagkatiwalaan lang sila. Para maging Qualified Theft dahil sa malubhang pang-aabuso ng tiwala, kailangang nahawakan o napuntahan nila ang gamit dahil sa mataas na tiwalang iyon (Viray v. People, 2013; Balicbalic v. People, 2023).",
        en: "Being an employee or someone trusted isn't enough. For Qualified Theft by grave abuse of confidence, they must have had hold of or access to the item because of that high degree of trust (Viray v. People, 2013; Balicbalic v. People, 2023).",
        hil: "Indi bastante nga empleyado ukon ginsaligan lang sila. Agod mangin Qualified Theft tungod sa grabe nga pag-abuso sa pagsalig, kinahanglan nakuptan ukon naabot nila ang butang tungod sa amo nga mataas nga pagsalig (Viray v. People, 2013; Balicbalic v. People, 2023).",
      },
      summaryLabel: { fil: "Hawak dahil sa tiwala", en: "Held through trust", hil: "Kupot tungod sa pagsalig" },
      when: (a) =>
        theftContinues(a) && !theftHeldForOwner(a) && theftTrusted(a),
      choices: [
        {
          value: "yes",
          label: {
            fil: "Oo, sila ang may hawak o access dahil sa tiwala o trabaho nila",
            en: "Yes, they had hold of it or access to it because of trust or their job",
            hil: "Huo, sila ang may kupot ukon access tungod sa pagsalig ukon trabaho nila",
          },
        },
        {
          value: "no",
          label: {
            fil: "Hindi, kinuha nila ito kahit hindi nila hawak",
            en: "No, they took it even though it wasn't in their hands",
            hil: "Indi, ginkuha nila ini bisan indi nila kupot",
          },
        },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "occasion",
      title: {
        fil: "Nangyari ba ito habang may sakuna o kaguluhan?",
        en: "Did this happen during a disaster or unrest?",
        hil: "Natabo bala ini samtang may kalamidad ukon kagamo?",
      },
      help: {
        fil: "Sunog, lindol, bagyo, pagsabog ng bulkan o ibang kalamidad, aksidente sa sasakyan, o kaguluhang sibil.",
        en: "A fire, earthquake, typhoon, volcanic eruption or other calamity, a vehicle accident, or civil unrest.",
        hil: "Sunog, linog, bagyo, pagbuto sang bulkan ukon iban nga kalamidad, aksidente sa salakyan, ukon kagamo sibil.",
      },
      why: {
        fil: "Qualified Theft (Art. 310) ang pagnanakaw sa gitna ng mga ganitong pangyayari, at mas mabigat ang parusa.",
        en: "Theft in the middle of events like these is Qualified Theft (Art. 310), and the penalty is heavier.",
        hil: "Qualified Theft (Art. 310) ang pagpanakaw sa tunga sang sini nga mga hitabo, kag mas mabug-at ang silot.",
      },
      summaryLabel: { fil: "Sa gitna ng sakuna", en: "During a disaster", hil: "Sa tunga sang kalamidad" },
      when: (a) => theftContinues(a) && !theftIsExempt(a),
      choices: [
        { value: "no", label: no },
        { value: "yes", label: yes },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "value",
      title: { fil: "Magkano ang halaga ng nakuha?", en: "How much was it worth?", hil: "Pila ang bili sang nakuha?" },
      help: {
        fil: "Ang halaga noong nawala ito. Kung marami, pagsamahin.",
        en: "Its value when it was lost. If there were several, add them up.",
        hil: "Ang bili sang nadula ini. Kon madamo, isuma tanan.",
      },
      why: {
        fil: "Ang halaga ang nagtatakda ng parusa sa Art. 309, ayon sa mga halagang itinakda ng RA 10951. Kailangan itong mapatunayan sa korte; hindi sapat ang tantiya lang (Merida v. People, 2008).",
        en: "The value sets the penalty under Art. 309, using the amounts in RA 10951. It has to be proven in court; an estimate alone isn't enough (Merida v. People, 2008).",
        hil: "Ang bili ang nagatakda sang silot sa Art. 309, suno sa mga kantidad nga gintakda sang RA 10951. Kinahanglan ini mapamatud-an sa korte; indi bastante ang tantiya lang (Merida v. People, 2008).",
      },
      summaryLabel: { fil: "Halaga", en: "Value", hil: "Bili" },
      when: (a) => theftContinues(a) && !theftIsExempt(a),
      choices: [
        ...theftBrackets.map(bracketChoice),
        { value: "gt2.2m", label: { fil: "Higit ₱2,200,000", en: "Over ₱2,200,000", hil: "Labaw sa ₱2,200,000" } },
        { value: "unknown", label: dontKnow },
      ],
    },
    {
      ...sameCity,
      when: (a) =>
        theftContinues(a) &&
        !theftIsExempt(a) &&
        !theftMayBeQualified(a) &&
        a.offender !== "stranger" &&
        theftBrackets.some((b) => b.value === a.value && b.barangayEligible),
    },
  ],
};

export const estafaBrackets: Bracket[] = [
  {
    value: "le40k",
    ruleId: "estafa.art315.4th",
    label: "₱40,000 pababa",
    over: 0,
    upTo: 40_000_00,
    clause: "Art. 315, 4th",
    penaltyName: "Arresto mayor (medium at maximum)",
    min: { m: 2, d: 1 },
    max: { m: 6 },
    barangayEligible: true,
  },
  {
    value: "40k-1.2m",
    ruleId: "estafa.art315.3rd",
    label: "higit ₱40,000 hanggang ₱1,200,000",
    over: 40_000_00,
    upTo: 1_200_000_00,
    clause: "Art. 315, 3rd",
    penaltyName: "Arresto mayor (maximum) hanggang prisión correccional (minimum)",
    min: { m: 4, d: 1 },
    max: { y: 2, m: 4 },
    barangayEligible: false,
  },
  {
    value: "1.2m-2.4m",
    ruleId: "estafa.art315.2nd",
    label: "higit ₱1,200,000 hanggang ₱2,400,000",
    over: 1_200_000_00,
    upTo: 2_400_000_00,
    clause: "Art. 315, 2nd",
    penaltyName: "Prisión correccional (minimum at medium)",
    min: { m: 6, d: 1 },
    max: { y: 4, m: 2 },
    barangayEligible: false,
  },
  {
    value: "2.4m-4.4m",
    ruleId: "estafa.art315.1st",
    label: "higit ₱2,400,000 hanggang ₱4,400,000",
    over: 2_400_000_00,
    upTo: 4_400_000_00,
    clause: "Art. 315, 1st",
    penaltyName: "Prisión correccional (maximum) hanggang prisión mayor (minimum)",
    min: { y: 4, m: 2, d: 1 },
    max: { y: 8 },
    barangayEligible: false,
  },
];

const estafa: Offense = {
  id: "estafa",
  name: { fil: "Estafa", en: "Estafa (swindling)", hil: "Estafa (pagpanglimbong)" },
  ref: "Art. 315",
  description: "Hindi naibalik ang pera o gamit, o naloko ka para magbigay.",
  definition: {
    fil: "Panloloko sa iba sa pamamagitan ng panlilinlang o pang-aabuso ng tiwala, na nagdudulot sa kanya ng pinsala.",
    en: "Defrauding another person through deceit or abuse of confidence, causing them damage.",
    hil: "Pagpanglimbong sa iban paagi sa pagpangdaya ukon pag-abuso sa pagsalig, nga nagadala sa iya sang kapierdihan.",
  },
  questions: [
    {
      id: "mode",
      title: {
        fil: "Paano napunta sa kanya ang pera o gamit?",
        en: "How did the money or item end up with them?",
        hil: "Paano nag-abot sa iya ang kuwarta ukon butang?",
      },
      help: {
        fil: "Ito ang pinakamahalagang tanong para sa ganitong kaso.",
        en: "This is the most important question for this kind of case.",
        hil: "Amo ini ang pinakaimportante nga pamangkot para sa sini nga klase sang kaso.",
      },
      why: {
        fil: "Hindi krimen ang simpleng hindi pagbabayad ng utang. Nagiging estafa ito kapag may panlilinlang, o inabuso ang tiwala sa perang ipinagkatiwala para sa tiyak na layunin.",
        en: "Simply not paying a debt is not a crime. It becomes estafa when there is deceit, or when trust is abused over money entrusted for a specific purpose.",
        hil: "Indi krimen ang simple nga indi pagbayad sang utang. Nangin estafa ini kon may pagpangdaya, ukon gin-abuso ang pagsalig sa kuwarta nga ginsalig para sa tiyak nga katuyuan.",
      },
      summaryLabel: { fil: "Paano naibigay", en: "How it was given", hil: "Paano ginhatag" },
      choices: [
        {
          value: "loan",
          label: { fil: "Pautang", en: "A loan", hil: "Pautang" },
          hint: { fil: "Nangako siyang babayaran", en: "They promised to pay it back", hil: "Nagpromisa sia nga bayaran" },
        },
        {
          value: "trust",
          label: {
            fil: "Ipinagkatiwala para sa tiyak na layunin",
            en: "Entrusted for a specific purpose",
            hil: "Ginsalig para sa tiyak nga katuyuan",
          },
          hint: {
            fil: "hal. pambili, ipapadala, ibebenta para sa akin",
            en: "e.g. to buy, send, or sell something for me",
            hil: "pananglitan, ipamakal, ipadala, ibaligya para sa akon",
          },
        },
        {
          value: "deceit",
          label: {
            fil: "Nagbigay ako dahil sa kasinungalingan",
            en: "I gave it because of a lie",
            hil: "Naghatag ako tungod sa kabutigan",
          },
          hint: {
            fil: "hal. pekeng pangalan, negosyo, o ari-arian",
            en: "e.g. a fake name, business, or property",
            hil: "pananglitan, peke nga ngalan, negosyo, ukon propiedad",
          },
        },
        {
          value: "check",
          label: {
            fil: "Nagbayad siya ng tsekeng tumalbog",
            en: "They paid with a check that bounced",
            hil: "Nagbayad sia sang tseke nga nag-bounce",
          },
        },
      ],
    },
    {
      id: "amount",
      title: {
        fil: "Magkano ang halagang sangkot?",
        en: "How much money is involved?",
        hil: "Pila ang kantidad nga nadalahig?",
      },
      help: {
        fil: "Ang kabuuang halagang hindi naibalik.",
        en: "The total amount that wasn't returned.",
        hil: "Ang kabug-osan nga kantidad nga wala nabalik.",
      },
      why: {
        fil: "Ang halaga ang nagtatakda ng saklaw ng parusa sa Art. 315, ayon sa mga halagang itinakda ng RA 10951.",
        en: "The amount sets the penalty range under Art. 315, using the amounts in RA 10951.",
        hil: "Ang kantidad ang nagatakda sang sakop sang silot sa Art. 315, suno sa mga kantidad nga gintakda sang RA 10951.",
      },
      summaryLabel: { fil: "Halaga", en: "Amount", hil: "Kantidad" },
      // Not asked for a bounced check (out of scope) or a loan (a civil matter whatever the amount).
      when: (a) => a.mode !== "check" && a.mode !== "loan",
      choices: [
        ...estafaBrackets.map(bracketChoice),
        { value: "gt4.4m", label: { fil: "Higit ₱4,400,000", en: "Over ₱4,400,000", hil: "Labaw sa ₱4,400,000" } },
        { value: "unknown", label: dontKnow },
      ],
    },
    {
      id: "demand",
      title: { fil: "Nasingil mo na ba siya?", en: "Have you asked them to pay or return it?", hil: "Ginsingil mo na bala sia?" },
      help: {
        fil: "Kasama ang text, chat, o sulat.",
        en: "A text, chat, or letter counts.",
        hil: "Lakip ang text, chat, ukon sulat.",
      },
      why: {
        fil: "Hindi nito binabago ang saklaw ng parusa, pero ang paniningil — lalo na kung nakasulat — ay mahalagang ebidensya na hindi niya ibinalik ang pera o gamit.",
        en: "It doesn't change the penalty range, but a demand — especially in writing — is important evidence that they didn't return the money or item.",
        hil: "Indi ini nagabag-o sang sakop sang silot, pero ang pagsingil — labi na kon nasulat — importante nga ebidensya nga wala niya ginbalik ang kuwarta ukon butang.",
      },
      summaryLabel: { fil: "Paniningil", en: "Demand", hil: "Pagsingil" },
      choices: [
        {
          value: "written",
          label: { fil: "Oo, nakasulat", en: "Yes, in writing", hil: "Huo, nasulat" },
          hint: { fil: "Text, chat, email, o sulat", en: "Text, chat, email, or letter", hil: "Text, chat, email, ukon sulat" },
        },
        { value: "verbal", label: { fil: "Oo, pasalita lang", en: "Yes, only by word of mouth", hil: "Huo, sa hambal lang" } },
        { value: "none", label: notYet },
      ],
    },
    {
      ...sameCity,
      // Only asked where it can change barangay referral.
      when: (a) => a.mode === "loan" || estafaBrackets.some((b) => b.value === a.amount && b.barangayEligible),
    },
  ],
};

// Robbery (Arts. 293–302): facts and referral only. No bracket table, peso threshold or penalty is
// held anywhere (docs/legal-review/robbery.md). Owner, consent and manner reuse theft's questions.
const theftQuestion = (id: string): Question => theft.questions.find((q) => q.id === id)!;
// A "yes" or a "not sure" goes straight to the referral: neither is classified (todo Step 4, Dec 8).
const seriousHarm = (a: Answers) => a.harm === "yes" || a.harm === "unsure";
const robberyViolencePath = (a: Answers) => !seriousHarm(a) && a.manner === "violence";
export const robberyForcePath = (a: Answers) => !seriousHarm(a) && a.manner === "force";
// Timing only matters once some violence, threat or weapon is reported or unknown.
const robberyAsksTiming = (a: Answers) =>
  robberyViolencePath(a) && !(a.hurt === "no" && a.threat === "no" && a.weapon === "no");

const robbery: Offense = {
  id: "robbery",
  name: {
    fil: "Robbery (pagkuha nang may dahas, pananakot, o pagsira)",
    en: "Robbery (taking by violence, intimidation, or force)",
    hil: "Robbery (pagkuha paagi sa kusog, pagpahadlok, ukon pagguba)",
  },
  ref: "Art. 293",
  description: "May kumuha ng gamit gamit ang dahas, pananakot, o pagsira.",
  definition: {
    fil: "Pagkuha ng gamit na pag-aari ng iba, para makinabang, sa pamamagitan ng dahas o pananakot sa tao, o pagpuwersa sa bagay (Art. 293).",
    en: "Taking personal property that belongs to someone else, for gain, by violence against or intimidation of a person, or by force upon a thing (Art. 293).",
    hil: "Pagkuha sang butang nga iya sang iban, para magpanginpuslan, paagi sa kusog ukon pagpahadlok sa tawo, ukon pagpuwersa sa butang (Art. 293).",
  },
  questions: [
    {
      id: "harm",
      title: {
        fil: "May namatay, malubhang nasaktan, o nakaranas ng sekswal na pang-aabuso?",
        en: "Did anyone die, get seriously hurt, or get sexually abused because of what happened?",
        hil: "May napatay, grabe nga nasakitan, ukon ginsekswal nga ginpang-abuso bangod sang natabo?",
      },
      help: {
        fil: "Pasensya na sa tanong. Hindi mo kailangang ikuwento ang detalye. Oo, Hindi, o Hindi sigurado lang ang sagot.",
        en: "We're sorry to ask. You don't have to tell us the details. Yes, No, or Not sure is enough.",
        hil: "Pasensya sa pamangkot. Indi mo kinahanglan ikuwento ang detalye. Huo, Indi, ukon Indi sigurado lang ang sabat.",
      },
      why: {
        fil: "Kung oo, hindi namin susuriin ang kaso. Mabigat ito at kailangan ang abogado, ang pulis, at ang tamang tulong (Art. 294).",
        en: "If yes, we won't assess the case. It is serious and needs a lawyer, the police, and the right support (Art. 294).",
        hil: "Kon huo, indi namon susihon ang kaso. Mabug-at ini kag kinahanglan ang abogado, ang pulis, kag ang husto nga bulig (Art. 294).",
      },
      summaryLabel: { fil: "Malubhang pinsala", en: "Serious harm", hil: "Grabe nga kapahamakan" },
      choices: [
        { value: "yes", label: yes },
        { value: "no", label: no },
        { value: "unsure", label: notSure },
      ],
    },
    { ...theftQuestion("owner"), when: (a) => !seriousHarm(a) },
    { ...theftQuestion("consent"), when: (a) => !seriousHarm(a) },
    // Consent never ends the flow here: a person can hand something over because of a threat.
    { ...theftQuestion("manner"), when: (a) => !seriousHarm(a) },
    {
      id: "hurt",
      title: {
        fil: "May tinamaan, tinulak, hinawakan nang mahigpit, o nasaktan ba?",
        en: "Was anyone hit, pushed, held down, or hurt?",
        hil: "May natamaan, ginduso, ginkapot sing hugot, ukon nasakitan bala?",
      },
      help: {
        fil: "Kahit pasa o maliit na sugat. Ang malubhang pinsala ay itinanong na sa itaas.",
        en: "Even a bruise or a small wound. Serious harm was already asked above.",
        hil: "Bisan pasa ukon gamay nga samad. Ang grabe nga kapahamakan natanong na sa ibabaw.",
      },
      why: {
        fil: "Ang dahas laban sa tao ay isa sa mga paraan para maging Robbery (Art. 293). Magkakaiba ang uri ng pinsala sa Art. 294, kaya hindi namin ito inuuri.",
        en: "Violence against a person is one of the ways a taking becomes robbery (Art. 293). Art. 294 treats injuries differently, so we don't classify them.",
        hil: "Ang kusog batok sa tawo isa sa mga paagi nga mangin Robbery ang pagkuha (Art. 293). Magkalain ang klase sang kasakit sa Art. 294, gani indi namon ini ginauri.",
      },
      summaryLabel: { fil: "Nasaktan", en: "Hurt", hil: "Nasakitan" },
      when: robberyViolencePath,
      choices: [
        { value: "yes", label: yes },
        { value: "no", label: no },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "threat",
      title: {
        fil: "May nagbanta o nagpatakot ba sa tao?",
        en: "Was anyone threatened or made afraid?",
        hil: "May nagpahadlok ukon nagpabutang sang kahadlok sa tawo bala?",
      },
      help: {
        fil: "Sa salita o sa kilos, hal. “Ibigay mo ang telepono mo.”",
        en: "By words or by actions, e.g. “Give me your phone.”",
        hil: "Sa pulong ukon sa buhat, pananglitan, “Ihatag mo ang imo telepono.”",
      },
      why: {
        fil: "Ang pananakot sa tao ay hiwalay na paraan mula sa pananakit (Art. 293). Itinatanong namin ang bawat isa nang magkahiwalay.",
        en: "Intimidating a person is a separate way from hurting them (Art. 293). We ask about each one apart.",
        hil: "Ang pagpahadlok sa tawo lain nga paagi sa pagsakit (Art. 293). Gintatanong namon ang kada isa nga bulag.",
      },
      summaryLabel: { fil: "Pananakot", en: "Threat", hil: "Pagpahadlok" },
      when: robberyViolencePath,
      choices: [
        { value: "yes", label: yes },
        { value: "no", label: no },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "weapon",
      title: {
        fil: "May ipinakita o ginamit bang sandata?",
        en: "Was a weapon shown or used?",
        hil: "May ginpakita ukon gingamit bala nga armas?",
      },
      help: {
        fil: "Ano ang nakita mo lang: hindi mo kailangang sabihin ang uri o modelo.",
        en: "Only what you saw: you don't need to name the type or model.",
        hil: "Ang nakita mo lang: indi mo kinahanglan nga ibalhag ang klase ukon modelo.",
      },
      why: {
        fil: "Ang nakitang sandata ay tumutulong ipakita kung may pananakot. Hindi nito binabago kung Robbery ito, at wala kaming kinakalkulang parusa.",
        en: "A weapon that was seen helps show whether there was intimidation. It doesn't decide whether this is robbery, and we compute no penalty.",
        hil: "Ang armas nga nakita nagabulig ipakita kon may pagpahadlok. Indi ini nagapasya kon Robbery ini, kag wala kami ginakwenta nga silot.",
      },
      summaryLabel: { fil: "Sandata", en: "Weapon", hil: "Armas" },
      when: robberyViolencePath,
      choices: [
        { value: "yes", label: yes },
        { value: "no", label: no },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "timing",
      title: {
        fil: "Kailan nangyari ang dahas o pananakot kaugnay ng pagkuha?",
        en: "When did the violence or threat happen, compared with the taking?",
        hil: "Kaisa natabo ang kusog ukon pagpahadlok kaangot sang pagkuha?",
      },
      help: pickClosest,
      why: {
        fil: "Kailangang may kaugnayan sa pagkuha ang dahas o pananakot: bago o habang kinukuha ang gamit (Art. 293).",
        en: "The violence or threat has to be connected to the taking: before or while the item is taken (Art. 293).",
        hil: "Kinahanglan may kaangtanan sa pagkuha ang kusog ukon pagpahadlok: antes ukon samtang ginakuha ang butang (Art. 293).",
      },
      summaryLabel: { fil: "Kailan ang dahas", en: "When", hil: "Kaisa" },
      when: robberyAsksTiming,
      choices: [
        {
          value: "before",
          label: {
            fil: "Bago kinuha ang gamit, para makuha ito",
            en: "Before the item was taken, to get it",
            hil: "Antes ginkuha ang butang, agod makuha ini",
          },
        },
        {
          value: "during",
          label: { fil: "Habang kinukuha ang gamit", en: "While the item was being taken", hil: "Samtang ginakuha ang butang" },
        },
        {
          value: "after",
          label: { fil: "Pagkatapos makuha ang gamit", en: "After the item was taken", hil: "Pagkatapos makuha ang butang" },
          hint: { fil: "hal. nang tumatakas na sila", en: "e.g. while they were getting away", hil: "pananglitan, samtang nagapanaw na sila" },
        },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "entry",
      title: {
        fil: "Paano sila nakapasok sa bahay o gusali?",
        en: "How did they get into the house or building?",
        hil: "Paano sila nakasulod sa balay ukon bilding?",
      },
      help: pickClosest,
      why: {
        fil: "Ang paraan ng pagpasok ay isa sa mga kondisyon ng Robbery sa pagpuwersa sa bagay (Art. 299 at 302).",
        en: "How they got in is one of the conditions for robbery by force upon things (Art. 299 and 302).",
        hil: "Ang paagi sang pagsulod isa sa mga kondisyon sang Robbery paagi sa pagpuwersa sa butang (Art. 299 kag 302).",
      },
      summaryLabel: { fil: "Paraan ng pagpasok", en: "How they got in", hil: "Paagi sang pagsulod" },
      when: robberyForcePath,
      choices: [
        {
          value: "ordinary",
          label: { fil: "Sa karaniwang pasukan, walang sinira", en: "Through an ordinary entrance, nothing broken", hil: "Sa kinaandan nga sulod, wala sing ginguba" },
        },
        {
          value: "opening",
          label: {
            fil: "Sa butas o daang hindi para sa pasukan o labasan",
            en: "Through an opening not meant for coming in or out",
            hil: "Sa buho ukon agyan nga indi para sa sulod ukon gua",
          },
        },
        {
          value: "broke",
          label: {
            fil: "Sinira ang pader, bubong, sahig, pinto, o bintana",
            en: "A wall, roof, floor, door, or window was broken",
            hil: "Ginguba ang pader, atop, salog, puertahan, ukon bintana",
          },
        },
        {
          value: "falsekey",
          label: {
            fil: "Gumamit ng pekeng susi, panungkit, o katulad na kasangkapan",
            en: "Used a false key, picklock, or similar tool",
            hil: "Naggamit sang peke nga yabi, panungkit, ukon kaangay nga gamit",
          },
        },
        {
          value: "pretend",
          label: {
            fil: "Nagpanggap na may awtoridad, o gumamit ng gawa-gawang pangalan",
            en: "Pretended to be an official, or used a made-up name",
            hil: "Nagpakaama nga may awtoridad, ukon naggamit sang gintuga nga ngalan",
          },
        },
        {
          value: "noentry",
          label: { fil: "Hindi sila pumasok sa loob", en: "They did not go inside", hil: "Wala sila nagsulod sa sulod" },
        },
        { value: "unsure", label: notSure },
      ],
    },
    {
      id: "receptacle",
      title: {
        fil: "May nakakandado o selyadong kabinet, kahon, o lalagyan bang pinilit na buksan?",
        en: "Was a locked or sealed cabinet, box, or container forced open?",
        hil: "May nakandado ukon selyado nga kabinet, kahon, ukon sudlanan bala nga ginpuwersa nga buksan?",
      },
      help: {
        fil: "Piliin ang pinakamalapit. Ang sirang kandado lang ay hindi agad nagpapasya.",
        en: "Pick the closest. A broken lock alone doesn't decide it.",
        hil: "Pilia ang pinakamalapit. Ang nabuak nga kandado lang indi dayon nagapasya.",
      },
      why: {
        fil: "Ang pagsira sa nakakandadong lalagyan, o ang pagtangay nito para buksan sa ibang lugar, ay kondisyon din sa Art. 299 at 302.",
        en: "Breaking a locked container, or carrying it off to open it elsewhere, is also a condition in Art. 299 and 302.",
        hil: "Ang pagguba sang nakandado nga sudlanan, ukon ang pagdala sini agod buksan sa iban nga lugar, kondisyon man sa Art. 299 kag 302.",
      },
      summaryLabel: { fil: "Nakakandadong lalagyan", en: "Locked container", hil: "Nakandado nga sudlanan" },
      when: robberyForcePath,
      choices: [
        {
          value: "broken",
          label: { fil: "Oo, sinira o pinuwersang buksan doon mismo", en: "Yes, broken or forced open right there", hil: "Huo, ginguba ukon ginpuwersa nga buksan didto mismo" },
        },
        {
          value: "carried",
          label: {
            fil: "Oo, tinangay at binuksan sa ibang lugar",
            en: "Yes, carried off and opened somewhere else",
            hil: "Huo, gindala kag ginbuksan sa iban nga lugar",
          },
        },
        { value: "none", label: { fil: "Wala", en: "None", hil: "Wala" } },
        { value: "unsure", label: notSure },
      ],
    },
  ],
};

export const offenses: Record<OffenseId, Offense> = { theft, estafa, robbery };
export const offenseList = Object.values(offenses);

export function isOffenseId(v: unknown): v is OffenseId {
  return typeof v === "string" && v in offenses;
}

export function visibleQuestions(offense: Offense, answers: Answers) {
  return offense.questions.filter((q) => !q.when || q.when(answers));
}

// Unanswered questions assume the first choice so the step count is known up front.
export function expectedQuestions(offense: Offense, answers: Answers) {
  const sim: Answers = {};
  const out: Question[] = [];
  for (const q of offense.questions) {
    if (q.when && !q.when(sim)) continue;
    out.push(q);
    sim[q.id] = answers[q.id] ?? q.choices[0].value;
  }
  return out;
}

export function pruneAnswers(offense: Offense, answers: Answers): Answers {
  const out: Answers = {};
  for (const q of offense.questions) {
    if (q.when && !q.when(out)) continue;
    const v = answers[q.id];
    if (v && q.choices.some((c) => c.value === v)) out[q.id] = v;
  }
  return out;
}

// Durations from Art. 27 RPC; periods from Art. 76 RPC.
export const glossary = {
  "arresto menor": "Pagkakakulong nang 1 hanggang 30 araw (Art. 27).",
  "arresto mayor": "Pagkakakulong nang 1 buwan at 1 araw hanggang 6 na buwan (Art. 27).",
  "prisión correccional": "Pagkakakulong nang 6 na buwan at 1 araw hanggang 6 na taon (Art. 27).",
  "prisión mayor": "Pagkakakulong nang 6 na taon at 1 araw hanggang 12 taon (Art. 27).",
  periods:
    "Hinahati ng batas ang bawat parusa sa tatlong magkakasunod na bahagi: minimum (pinakamababa), medium (gitna), at maximum (pinakamataas) (Art. 76).",
  statutory:
    "Ang saklaw ng parusang nakasulat sa batas para sa paglabag na ito. Hindi ito ang tiyak na sentensya: ang korte pa rin ang magpapasya batay sa ebidensya, sa mga pangyayaring nagpapabigat o nagpapagaan, at sa iba pang batas gaya ng Indeterminate Sentence Law.",
  provision:
    "Ang tiyak na bahagi ng batas na pinagbatayan. Halimbawa, ang “Art. 309, par. 4” ay ang ika-4 na talata ng Artikulo 309 ng Revised Penal Code.",
  "RA 10951":
    "Batas noong 2017 na nag-update sa mga halaga ng pera sa Revised Penal Code, kasama ang mga halagang nagtatakda ng parusa sa pagnanakaw at estafa.",
} as const;

type PenaltyTerm = "arresto menor" | "arresto mayor" | "prisión correccional" | "prisión mayor";

export function splitPenaltyTerms(name: string): (string | { term: PenaltyTerm; text: string })[] {
  return name
    .split(/(arresto menor|arresto mayor|prisión correccional|prisión mayor)/i)
    .filter(Boolean)
    .map((part) => {
      const term = part.toLowerCase() as PenaltyTerm;
      return term in glossary ? { term, text: part } : part;
    });
}

