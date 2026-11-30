import type { Answers, Bracket, Lang, Offense, OffenseId, Question, Source } from "./types";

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

const sameCity: Question = {
  id: "sameCity",
  title: "Nakatira ba kayo sa iisang lungsod o bayan?",
  help: "Ikaw at ang taong tinutukoy mo.",
  why: "Para sa magagaang kaso (hanggang 1 taong pagkakakulong o ₱5,000 na multa), kailangang dumaan muna sa barangay kung pareho kayong nakatira sa iisang lungsod o bayan (RA 7160, Sec. 408).",
  summaryLabel: "Iisang lungsod",
  choices: [
    { value: "yes", label: "Oo" },
    { value: "no", label: "Hindi" },
    { value: "unknown", label: "Hindi ko alam" },
  ],
};

export const theftBrackets: Bracket[] = [
  {
    value: "le500",
    ruleId: "theft.art309.p6",
    label: "₱500 pababa",
    clause: "Art. 309, par. 6",
    penaltyName: "Arresto mayor (minimum at medium)",
    min: { m: 1, d: 1 },
    max: { m: 4 },
    barangayEligible: true,
  },
  {
    value: "500-5k",
    ruleId: "theft.art309.p5",
    label: "₱501 – ₱5,000",
    clause: "Art. 309, par. 5",
    penaltyName: "Arresto mayor (buong saklaw)",
    min: { m: 1, d: 1 },
    max: { m: 6 },
    barangayEligible: true,
  },
  {
    value: "5k-20k",
    ruleId: "theft.art309.p4",
    label: "₱5,001 – ₱20,000",
    clause: "Art. 309, par. 4",
    penaltyName: "Arresto mayor (medium) hanggang prisión correccional (minimum)",
    min: { m: 2, d: 1 },
    max: { y: 2, m: 4 },
    barangayEligible: false,
  },
  {
    value: "20k-600k",
    ruleId: "theft.art309.p3",
    label: "₱20,001 – ₱600,000",
    clause: "Art. 309, par. 3",
    penaltyName: "Prisión correccional (minimum at medium)",
    min: { m: 6, d: 1 },
    max: { y: 4, m: 2 },
    barangayEligible: false,
  },
  {
    value: "600k-1.2m",
    ruleId: "theft.art309.p2",
    label: "₱600,001 – ₱1,200,000",
    clause: "Art. 309, par. 2",
    penaltyName: "Prisión correccional (medium at maximum)",
    min: { y: 2, m: 4, d: 1 },
    max: { y: 6 },
    barangayEligible: false,
  },
  {
    value: "1.2m-2.2m",
    ruleId: "theft.art309.p1",
    label: "₱1,200,001 – ₱2,200,000",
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
// Art. 310 circumstance answered yes or unsure.
const theftMayBeQualified = (a: Answers) =>
  a.offender === "servant" ||
  theftHeldForOwner(a) ||
  ((a.offender === "employee" || a.offender === "entrusted") && a.trustAccess !== "no") ||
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
      title: "Kanino ang gamit na nakuha?",
      help: "Kahit hindi sa iyo, basta hindi sa kumuha.",
      why: "Pagnanakaw lang kung pag-aari ng iba ang gamit (Art. 308). Kung naniniwala ang kumuha na kanya ito, maaaring walang layuning magnakaw (Pit-og v. People, 1990).",
      summaryLabel: "May-ari",
      choices: [
        { value: "mine", label: "Akin o ng pamilya ko" },
        { value: "held", label: "Sa iba, pero nasa pangangalaga ko", hint: "hal. gamit ng amo, hiniram ko, o ipinatago sa akin" },
        { value: "shared", label: "Hati kami ng kumuha, o may hinahabol siyang karapatan dito", hint: "hal. pinagsasaluhan, mana, o pinagtatalunan" },
        { value: "unsure", label: "Hindi sigurado" },
      ],
    },
    {
      id: "consent",
      title: "Pumayag ka ba (o ang may-ari) na kunin o hawakan nila ito?",
      help: "Isipin kung paano napunta sa kanila ang gamit.",
      why: "Walang pagnanakaw kung may pahintulot. Kung ikaw mismo ang nagbigay o nagpahiram, maaaring estafa o sibil na usapin ito, hindi pagnanakaw.",
      summaryLabel: "Pahintulot",
      choices: [
        { value: "no", label: "Hindi, kinuha nang walang pahintulot" },
        { value: "entrusted", label: "Ibinigay, ipinahawak, o ipinahiram ko, pero hindi na ibinalik" },
        { value: "unsure", label: "Hindi sigurado" },
      ],
    },
    {
      id: "possession",
      title: "Para saan ito ipinagkatiwala sa kanila?",
      help: "Piliin ang pinakamalapit.",
      why: "Kung para hawakan o bantayan lang para sa iyo (hal. kahera), pagnanakaw ang hindi pagbabalik nito. Kung binigyan sila ng karapatang pangasiwaan ito, maaaring estafa (Chua-Burce v. CA, 2000; Reside v. People, 2020).",
      summaryLabel: "Pagkakatiwala",
      when: (a) => a.consent === "entrusted",
      choices: [
        { value: "material", label: "Para hawakan o bantayan lang para sa akin", hint: "hal. kahera, kasambahay, tagabantay ng tindahan" },
        { value: "juridical", label: "Para ibenta, ipambayad, o pangasiwaan nila", hint: "May obligasyon silang ibigay ang pera o ibalik ang gamit" },
        { value: "loan", label: "Hiniram o inutang nila" },
        { value: "unsure", label: "Hindi sigurado" },
      ],
    },
    {
      id: "manner",
      title: "Paano nakuha ang gamit?",
      help: "Piliin ang pinakamalapit sa nangyari.",
      why: "Kapag may dahas o pananakot sa tao, Robbery na ito (Art. 293), hindi pagnanakaw. Kasama rin sa pagnanakaw ang pagtatago ng napulot na gamit sa halip na ibalik (Art. 308, ikalawang talata, blg. 1).",
      summaryLabel: "Paraan",
      when: (a) => !theftEndsAtConsent(a) && !theftHeldForOwner(a),
      choices: [
        { value: "stealth", label: "Kinuha nang palihim o habang wala ako" },
        { value: "found", label: "Napulot ang nawala kong gamit at hindi isinauli" },
        { value: "force", label: "May sinira o pinuwersa", hint: "hal. pinto, bintana, kandado, kabinet" },
        { value: "violence", label: "May dahas o pananakot sa tao" },
        { value: "unsure", label: "Hindi ko alam kung paano" },
      ],
    },
    {
      id: "forcePlace",
      title: "Saan ginamit ang pagsira o pagpuwersa?",
      help: "Mahalaga kung pumasok sila sa bahay o gusali.",
      why: "Robbery lang ang pagsira kung ginamit ito para makapasok sa bahay o gusali, o para buksan ang nakakandadong lalagyan sa loob nito (Art. 299 at 302). Kung hindi sila pumasok, pagnanakaw pa rin ito (People v. Jaranilla, 1974).",
      summaryLabel: "Saan ang pagsira",
      when: (a) => a.manner === "force" && !theftEndsAtConsent(a) && !theftHeldForOwner(a),
      choices: [
        { value: "entry", label: "Para makapasok sa bahay, gusali, o tindahan", hint: "hal. sinira ang pinto o bintana, dumaan sa hindi pintuan, o gumamit ng pekeng susi" },
        { value: "inside", label: "Sa loob ng bahay o gusali", hint: "Binuksan o tinangay ang nakakandadong kabinet, kahon, o lalagyan" },
        { value: "outside", label: "Sa labas, nang hindi pumapasok", hint: "hal. kadena ng bisikleta, bintana ng sasakyan, kulungan ng hayop" },
        { value: "unsure", label: "Hindi sigurado" },
      ],
    },
    {
      id: "kind",
      title: "Anong klase ang nakuha?",
      help: "Kung marami, piliin ang may espesyal na kategorya kung mayroon.",
      why: "Ang sasakyang de-motor ay sakop ng Anti-Carnapping Act (RA 10883) at ang malalaking hayop ng PD 533. Ang sulat o padala sa koreo, niyog mula sa taniman, at isda mula sa palaisdaan ay Qualified Theft (Art. 310).",
      summaryLabel: "Uri ng gamit",
      when: (a) => !theftEndsAtConsent(a) && !theftIsRobbery(a),
      choices: [
        { value: "ordinary", label: "Pera o pangkaraniwang gamit", hint: "hal. cellphone, alahas, bisikleta, paninda" },
        { value: "vehicle", label: "Sasakyang de-motor", hint: "Kotse, motorsiklo, tricycle" },
        { value: "cattle", label: "Malaking hayop", hint: "Kalabaw, baka, kabayo" },
        { value: "mail", label: "Sulat o padala sa koreo" },
        { value: "coconut", label: "Niyog na kinuha sa loob ng taniman" },
        { value: "fish", label: "Isda mula sa palaisdaan" },
      ],
    },
    {
      id: "offender",
      title: "Sino ang kumuha?",
      help: "Kung hindi sigurado, piliin ang “Hindi ko kilala”.",
      why: "Mas mabigat kung kasambahay ang kumuha (Art. 310). Sa ilang malalapit na kapamilya, walang kriminal na pananagutan, sibil lang (Art. 332).",
      summaryLabel: "Kumuha",
      when: theftContinues,
      choices: [
        { value: "stranger", label: "Hindi ko kilala" },
        { value: "acquaintance", label: "Kakilala", hint: "Kapitbahay, kaibigan, o bisita" },
        { value: "servant", label: "Kasambahay", hint: "Katulong, yaya, o iba pang naninilbihan sa bahay" },
        { value: "employee", label: "Empleyado o katrabaho" },
        { value: "entrusted", label: "Iba pang taong pinagkatiwalaan ko", hint: "hal. tagabantay, kasosyo, may hawak ng susi" },
        { value: "familyDirect", label: "Asawa, magulang, lolo o lola, anak, apo, biyenan, o manugang" },
        { value: "sibling", label: "Kapatid, bayaw, o hipag" },
        { value: "relative", label: "Ibang kamag-anak", hint: "hal. pinsan, tito, tita, pamangkin" },
      ],
    },
    {
      id: "livingTogether",
      title: "Magkasama ba kayong nakatira?",
      help: "Sa iisang bahay noong nangyari ito.",
      why: "Para sa kapatid, bayaw, at hipag, walang kriminal na pananagutan lang kung magkasama kayong nakatira (Art. 332, blg. 3).",
      summaryLabel: "Magkasama sa bahay",
      when: (a) => theftContinues(a) && a.offender === "sibling",
      choices: [
        { value: "yes", label: "Oo" },
        { value: "no", label: "Hindi" },
        { value: "unsure", label: "Hindi sigurado" },
      ],
    },
    {
      id: "trustAccess",
      title: "Dahil ba sa tiwala o trabaho nila kaya nila nahawakan ang gamit?",
      help: "Halimbawa: sila ang may hawak ng pera, susi, o imbentaryo.",
      why: "Hindi sapat na empleyado o pinagkatiwalaan lang sila. Para maging Qualified Theft dahil sa malubhang pang-aabuso ng tiwala, kailangang nahawakan o napuntahan nila ang gamit dahil sa mataas na tiwalang iyon (Viray v. People, 2013; Balicbalic v. People, 2023).",
      summaryLabel: "Hawak dahil sa tiwala",
      when: (a) =>
        theftContinues(a) && !theftHeldForOwner(a) && (a.offender === "employee" || a.offender === "entrusted"),
      choices: [
        { value: "yes", label: "Oo, sila ang may hawak o access dahil sa tiwala o trabaho nila" },
        { value: "no", label: "Hindi, kinuha nila ito kahit hindi nila hawak" },
        { value: "unsure", label: "Hindi sigurado" },
      ],
    },
    {
      id: "occasion",
      title: "Nangyari ba ito habang may sakuna o kaguluhan?",
      help: "Sunog, lindol, bagyo, pagsabog ng bulkan o ibang kalamidad, aksidente sa sasakyan, o kaguluhang sibil.",
      why: "Qualified Theft (Art. 310) ang pagnanakaw sa gitna ng mga ganitong pangyayari, at mas mabigat ang parusa.",
      summaryLabel: "Sa gitna ng sakuna",
      when: (a) => theftContinues(a) && !theftIsExempt(a),
      choices: [
        { value: "no", label: "Hindi" },
        { value: "yes", label: "Oo" },
        { value: "unsure", label: "Hindi sigurado" },
      ],
    },
    {
      id: "value",
      title: "Magkano ang halaga ng nakuha?",
      help: "Ang halaga noong nawala ito. Kung marami, pagsamahin.",
      why: "Ang halaga ang nagtatakda ng parusa sa Art. 309, ayon sa mga halagang itinakda ng RA 10951. Kailangan itong mapatunayan sa korte; hindi sapat ang tantiya lang (Merida v. People, 2008).",
      summaryLabel: "Halaga",
      when: (a) => theftContinues(a) && !theftIsExempt(a),
      choices: [
        ...theftBrackets.map((b) => ({ value: b.value, label: b.label })),
        { value: "gt2.2m", label: "Higit ₱2,200,000" },
        { value: "unknown", label: "Hindi ko alam" },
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
    clause: "Art. 315, 4th",
    penaltyName: "Arresto mayor (medium at maximum)",
    min: { m: 2, d: 1 },
    max: { m: 6 },
    barangayEligible: true,
  },
  {
    value: "40k-1.2m",
    ruleId: "estafa.art315.3rd",
    label: "₱40,001 – ₱1,200,000",
    clause: "Art. 315, 3rd",
    penaltyName: "Arresto mayor (maximum) hanggang prisión correccional (minimum)",
    min: { m: 4, d: 1 },
    max: { y: 2, m: 4 },
    barangayEligible: false,
  },
  {
    value: "1.2m-2.4m",
    ruleId: "estafa.art315.2nd",
    label: "₱1,200,001 – ₱2,400,000",
    clause: "Art. 315, 2nd",
    penaltyName: "Prisión correccional (minimum at medium)",
    min: { m: 6, d: 1 },
    max: { y: 4, m: 2 },
    barangayEligible: false,
  },
  {
    value: "2.4m-4.4m",
    ruleId: "estafa.art315.1st",
    label: "₱2,400,001 – ₱4,400,000",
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
      title: "Paano napunta sa kanya ang pera o gamit?",
      help: "Ito ang pinakamahalagang tanong para sa ganitong kaso.",
      why: "Hindi krimen ang simpleng hindi pagbabayad ng utang. Nagiging estafa ito kapag may panlilinlang, o inabuso ang tiwala sa perang ipinagkatiwala para sa tiyak na layunin.",
      summaryLabel: "Paano naibigay",
      choices: [
        { value: "loan", label: "Pautang", hint: "Nangako siyang babayaran" },
        { value: "trust", label: "Ipinagkatiwala para sa tiyak na layunin", hint: "hal. pambili, ipapadala, ibebenta para sa akin" },
        { value: "deceit", label: "Nagbigay ako dahil sa kasinungalingan", hint: "hal. pekeng pangalan, negosyo, o ari-arian" },
        { value: "check", label: "Nagbayad siya ng tsekeng tumalbog" },
      ],
    },
    {
      id: "amount",
      title: "Magkano ang halagang sangkot?",
      help: "Ang kabuuang halagang hindi naibalik.",
      why: "Ang halaga ang nagtatakda ng saklaw ng parusa sa Art. 315, ayon sa mga halagang itinakda ng RA 10951.",
      summaryLabel: "Halaga",
      // Not asked for a bounced check (out of scope) or a loan (a civil matter whatever the amount).
      when: (a) => a.mode !== "check" && a.mode !== "loan",
      choices: [
        ...estafaBrackets.map((b) => ({ value: b.value, label: b.label })),
        { value: "gt4.4m", label: "Higit ₱4,400,000" },
        { value: "unknown", label: "Hindi ko alam" },
      ],
    },
    {
      id: "demand",
      title: "Nasingil mo na ba siya?",
      help: "Kasama ang text, chat, o sulat.",
      why: "Hindi nito binabago ang saklaw ng parusa, pero ang paniningil — lalo na kung nakasulat — ay mahalagang ebidensya na hindi niya ibinalik ang pera o gamit.",
      summaryLabel: "Paniningil",
      choices: [
        { value: "written", label: "Oo, nakasulat", hint: "Text, chat, email, o sulat" },
        { value: "verbal", label: "Oo, pasalita lang" },
        { value: "none", label: "Hindi pa" },
      ],
    },
    {
      ...sameCity,
      // Only asked where it can change barangay referral.
      when: (a) => a.mode === "loan" || estafaBrackets.some((b) => b.value === a.amount && b.barangayEligible),
    },
  ],
};

// Ordinance text not yet verified.
const noise: Offense = {
  id: "noise",
  name: {
    fil: "Paglabag sa ordinansa sa ingay",
    en: "Noise ordinance violation",
    hil: "Paglapas sa ordinansa sa gahod",
  },
  ref: "Iloilo City",
  description: "Sobrang ingay ng kapitbahay o ng isang lugar.",
  definition: {
    fil: "Paglabag sa lokal na patakaran ng Iloilo City tungkol sa ingay.",
    en: "A violation of an Iloilo City local rule on noise.",
    hil: "Paglapas sa lokal nga pagsulundan sang Iloilo City parte sa gahod.",
  },
  questions: [
    {
      id: "frequency",
      title: "Gaano kadalas ito nangyayari?",
      help: "Piliin ang pinakamalapit.",
      why: "Ang paulit-ulit na ingay ay mas madaling patunayan at idulog sa barangay.",
      summaryLabel: "Dalas",
      choices: [
        { value: "once", label: "Isang beses lang" },
        { value: "sometimes", label: "Paminsan-minsan" },
        { value: "nightly", label: "Halos gabi-gabi" },
      ],
    },
    {
      id: "time",
      title: "Anong oras karaniwang nangyayari?",
      help: "Kung iba-iba, piliin ang pinakamadalas.",
      why: "Karaniwang may itinakdang oras ang mga ordinansa sa ingay, lalo na sa gabi.",
      summaryLabel: "Oras",
      choices: [
        { value: "day", label: "Sa araw" },
        { value: "evening", label: "Gabi, bago maghatinggabi" },
        { value: "late", label: "Lampas hatinggabi" },
      ],
    },
    {
      id: "talked",
      title: "Nakausap mo na ba sila tungkol dito?",
      help: "Kahit pasalita lang.",
      why: "Karaniwang itinatanong ito sa barangay, at nakatutulong sa mas mabilis na pag-aayos.",
      summaryLabel: "Nakausap na",
      choices: [
        { value: "no", label: "Hindi pa" },
        { value: "yes", label: "Oo, pero walang nagbago" },
      ],
    },
    sameCity,
  ],
};

export const offenses: Record<OffenseId, Offense> = { theft, estafa, noise };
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

// Bracket labels and penalty names are written once, in Filipino. Other languages swap only the
// Filipino connecting words; amounts, penalty terms and periods are never retyped. The swaps are
// drafts, not yet reviewed by a native Hiligaynon speaker.
const bracketWords: Record<Exclude<Lang, "fil">, [RegExp, string][]> = {
  en: [
    [/\bbuong saklaw\b/g, "full range"],
    [/\bpababa\b/g, "or less"],
    [/\bhanggang\b/g, "to"],
    [/\bat\b/g, "and"],
  ],
  hil: [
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
