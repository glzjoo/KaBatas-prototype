// Penalties come only from the bracket tables in offenses.ts; uncovered cases are flagged, never estimated.
import {
  assistance,
  cases,
  estafaBrackets,
  localizeBracketText,
  offenses,
  pruneAnswers,
  sources,
  theftBrackets,
  theftEndsAtConsent,
  theftHeldForOwner,
  theftIsExempt,
  theftIsRobbery,
  theftIsSpecialLaw,
  theftTrusted,
  visibleQuestions,
} from "./offenses";
import type { AssessmentInput } from "./params";
import type { Answers, Bracket, Duration, Lang, LocalizedText, NextStep, OffenseId, Result, Source, Uncertainty } from "./types";

type AssessOutcome = { ok: true; result: Result } | { ok: false; missing: number };

type RuleResult = Omit<Result, "offenseId" | "offenseName" | "via" | "answersUsed" | "uncertainty"> & {
  uncertainty?: Uncertainty;
};

const tidy = (s: string) => s.replace(/\s{2,}/g, " ").trim();

const notGuaranteed: LocalizedText = {
  fil: "Hindi ito ang tiyak na hatol — ang korte pa rin ang magpapasya batay sa ebidensya at sa mga pangyayari.",
  en: "This is not a guaranteed sentence — the court decides based on the evidence and the circumstances.",
  hil: "Indi ini ang sigurado nga sentensya — ang korte gihapon ang magadesisyon pasad sa ebidensya kag sa mga kahimtangan.",
};

const legalAid: NextStep[] = [assistance.pao, assistance.ibp];

// RA 7160, Sec. 408: Lupong Tagapamayapa first for same-city parties.
const barangayStep: NextStep = {
  title: "Dumulog muna sa barangay",
  detail:
    "Dahil magaan ang posibleng parusa at pareho kayong nakatira sa iisang lungsod o bayan, karaniwang kailangan munang dumaan sa Lupong Tagapamayapa bago magsampa sa korte (RA 7160, Sec. 408).",
};
const barangayCondition =
  "Hanggang 1 taon ang parusa at iisang lungsod → dadaan muna sa barangay (RA 7160, Sec. 408).";
// For results with no penalty range (a loan), where the 1-year limit isn't the reason.
const sameCityCondition = "Iisang lungsod o bayan → dadaan muna sa barangay (RA 7160, Sec. 408).";

// Unknown same city affects only barangay referral, not the offense or penalty.
const sameCityUnknown: Uncertainty["missing"][number] = {
  fact: "Kung nakatira kayo sa iisang lungsod o bayan",
  effect:
    "Kung oo, karaniwang dadaan muna sa Lupong Tagapamayapa ng barangay bago magsampa sa korte (RA 7160, Sec. 408). Hindi nito binabago ang parusa.",
};
const barangayMissing = (a: Answers) => (a.sameCity === "unknown" ? [sameCityUnknown] : []);

function penaltyExplanation(name: LocalizedText, b: Bracket, article: string): LocalizedText {
  return {
    fil: `Batay sa mga sagot mo, ang nangyari ay maaaring ituring na ${name.fil.toLowerCase()} (${article}). Dahil ang halaga ay ${b.label}, ang parusang itinakda ng batas ay ${formatRange(b.min, b.max, "fil")} na pagkakakulong. ${notGuaranteed.fil}`,
    en: `Based on your answers, this may be considered ${name.en.toLowerCase()} (${article}). Because the amount is ${localizeBracketText(b.label, "en")}, the penalty set by law is ${formatRange(b.min, b.max, "en")} of imprisonment. ${notGuaranteed.en}`,
    hil: `Pasad sa imo mga sabat, ang natabo mahimo nga isipon nga ${name.hil.toLowerCase()} (${article}). Tungod kay ang balor ${localizeBracketText(b.label, "hil")}, ang silot nga ginatakda sang layi amo ang ${formatRange(b.min, b.max, "hil")} nga pagkapriso. ${notGuaranteed.hil}`,
  };
}

function outOfScopeExplanation(offense: LocalizedText, article: string): LocalizedText {
  return {
    fil: `Maaaring ${offense.fil} ito (${article}). Iba at mas mabigat ang parusa nito, at hindi pa ito sakop ng KaBatas. Hindi kami magbibigay ng hula — kumonsulta sa PAO o sa abogado.`,
    en: `This may be ${offense.en} (${article}). Its penalty is different and heavier, and KaBatas doesn't cover it yet. We won't guess — please consult PAO or a lawyer.`,
    hil: `Mahimo nga ${offense.hil} ini (${article}). Iban kag mas mabug-at ang silot sini, kag wala pa ini nasakop sang KaBatas. Indi kami magtsamba — magpakonsulta sa PAO ukon sa abogado.`,
  };
}

// A new OffenseId fails to compile until it has its own rules here.
const assessors: Record<OffenseId, (a: Answers) => RuleResult> = {
  theft: assessTheft,
  estafa: assessEstafa,
  robbery: assessRobbery,
};

export function assess(input: AssessmentInput): AssessOutcome {
  const offense = offenses[input.offense];
  // Never trust the caller: drop invalid values and answers to questions that aren't asked.
  const answers = pruneAnswers(offense, input.answers);
  const questions = visibleQuestions(offense, answers);
  const missing = questions.filter((q) => !answers[q.id]).length;
  if (missing > 0) return { ok: false, missing };

  const ruleResult = assessors[offense.id](answers);

  return {
    ok: true,
    result: {
      ...ruleResult,
      explain: { fil: tidy(ruleResult.explain.fil), en: tidy(ruleResult.explain.en), hil: tidy(ruleResult.explain.hil) },
      uncertainty: ruleResult.uncertainty ?? { missing: [], unsupported: [], review: [] },
      offenseId: offense.id,
      offenseName: offense.name,
      via: input.via,
      answersUsed: questions.map((q) => ({
        question: q.summaryLabel,
        answer: q.choices.find((c) => c.value === answers[q.id])!.label,
      })),
    },
  };
}

// Theft: other offense, then Art. 332, Art. 310, Art. 309 bracket. The Art. 310 increase is not computed.

type Missing = Uncertainty["missing"][number];

const andWord: Record<Lang, string> = { fil: "at", en: "and", hil: "kag" };
const toWord: Record<Lang, string> = { fil: "hanggang", en: "to", hil: "tubtob" };

const join = (parts: string[], lang: Lang) =>
  parts.length <= 1 ? parts.join("") : `${parts.slice(0, -1).join(", ")} ${andWord[lang]} ${parts[parts.length - 1]}`;

const joinLocalized = (parts: LocalizedText[]): LocalizedText => ({
  fil: join(parts.map((p) => p.fil), "fil"),
  en: join(parts.map((p) => p.en), "en"),
  hil: join(parts.map((p) => p.hil), "hil"),
});

const conditionalNote: LocalizedText = {
  fil: "Kondisyonal ito: may mga detalyeng hindi mo pa alam na maaaring magbago sa resulta, nakalista sa itaas.",
  en: "This is conditional: some facts you don't know yet could change the result; they are listed above.",
  hil: "Kondisyonal ini: may mga detalye nga wala mo pa nahibaluan nga mahimo magbag-o sang resulta; nakalista ini sa ibabaw.",
};

const qualifierReason = {
  servant: {
    fil: "kasambahay ang kumuha",
    en: "the person who took it is a domestic worker",
    hil: "kasambahay ang nagkuha",
  },
  heldForOwner: {
    fil: "ipinagkatiwala mo sa kanila ang gamit para hawakan para sa iyo",
    en: "you entrusted the property to them to hold for you",
    hil: "ginsalig mo sa ila ang butang agod kuptan para sa imo",
  },
  trustAccess: {
    fil: "nahawakan nila ang gamit dahil sa tiwala o trabaho nila",
    en: "they had access to it because of the trust placed in them or their job",
    hil: "nakuptan nila ang butang tungod sa pagsalig sa ila ukon sa ila obra",
  },
  mail: { fil: "sulat o padala sa koreo ang nakuha", en: "the property is mail matter", hil: "sulat ukon padala sa koreo ang ginkuha" },
  coconut: {
    fil: "niyog ito na kinuha sa loob ng taniman",
    en: "coconuts were taken from the premises of a plantation",
    hil: "lubi ini nga ginkuha sa sulod sang talamnan",
  },
  fish: { fil: "isda ito mula sa palaisdaan", en: "fish were taken from a fishpond or fishery", hil: "isda ini halin sa fishpond ukon pangisdaan" },
  occasion: {
    fil: "nangyari ito sa gitna ng sakuna, aksidente sa sasakyan, o kaguluhan",
    en: "it happened during a calamity, a vehicular accident, or a civil disturbance",
    hil: "natabo ini sa tunga sang kalamidad, aksidente sa salakyan, ukon kagamo",
  },
} satisfies Record<string, LocalizedText>;

const art310Unsupported =
  "Hindi pa kinakalkula ang parusang “dalawang antas na mas mataas” ng Art. 310. Kailangan dito ang mga patakaran sa pagtaas ng parusa (Art. 61 at 65 ng RPC), na hindi pa naisasama sa aming mga patakaran at hindi pa nasusuri ng abogado.";

const theftBasis = (article: string, extra: Source[] = [], qualified = false) => ({
  // BP 71 goes with the law name: the results page explains `amendment` as RA 10951.
  law: qualified ? "Revised Penal Code (Art. 310 ayon sa BP 71, 1980)" : "Revised Penal Code",
  article,
  amendment: "RA 10951 (2017), Sec. 81",
  sources: [sources.ra10951, ...(qualified ? [sources.bp71] : []), sources.rpc, ...extra].filter(
    (src, i, all) => all.findIndex((x) => x.url === src.url) === i,
  ),
});

// Each "Hindi sigurado" / "Hindi ko alam" and what knowing the answer could change.
// Several can apply at once; they're listed in this order.
const theftMissingRules: (Missing & { when: (a: Answers) => boolean })[] = [
  {
    when: (a) => a.owner === "unsure",
    fact: "Kung kanino ang gamit",
    effect: "Pagnanakaw lang ito kung pag-aari ng iba ang gamit (Art. 308). Kung sa kumuha pala ito, walang pagnanakaw.",
  },
  {
    when: (a) => a.owner === "shared",
    fact: "Kung naniniwala ang kumuha na kanya ang gamit",
    effect:
      "Kung kinuha nila ito sa tapat na paniniwalang kanila ito o may karapatan sila, maaaring walang layuning magnakaw at sibil na usapin ito (Pit-og v. People, 1990).",
  },
  {
    when: (a) => a.consent === "unsure",
    fact: "Kung may pahintulot",
    effect: "Walang pagnanakaw kung pumayag ang may-ari. Kung ipinagkatiwala ang gamit sa kanila, maaaring estafa ito sa halip.",
  },
  {
    when: (a) => a.consent === "entrusted" && a.possession === "unsure",
    fact: "Para saan ipinagkatiwala ang gamit",
    effect:
      "Kung para hawakan lang para sa iyo, pagnanakaw o qualified theft ito. Kung binigyan sila ng karapatang pangasiwaan ito, maaaring estafa (Chua-Burce v. CA, 2000).",
  },
  {
    when: (a) => a.manner === "unsure" && !theftHeldForOwner(a),
    fact: "Paano nakuha ang gamit",
    effect:
      "Kung may dahas o pananakot, o kung pumasok sila sa bahay o gusali sa pamamagitan ng pagsira, Robbery ito (Art. 293, 299, 302) at iba ang parusa.",
  },
  {
    when: (a) => a.manner === "force" && a.forcePlace === "unsure",
    fact: "Kung pumasok sila sa bahay o gusali",
    effect:
      "Kung ginamit ang pagsira para makapasok, o para buksan ang nakakandadong lalagyan sa loob, Robbery ito (Art. 299, 302), hindi pagnanakaw.",
  },
  {
    when: (a) => a.offender === "sibling" && a.livingTogether === "unsure",
    fact: "Kung magkasama kayong nakatira",
    effect: "Kung oo, walang kriminal na pananagutan, sibil lang (Art. 332, blg. 3).",
  },
  {
    when: (a) => a.trusted === "unsure",
    fact: "Kung pinagkakatiwalaan mo ang taong kumuha",
    effect:
      "Kung oo, at nahawakan nila ang gamit dahil sa tiwalang iyon, maaaring Qualified Theft (Art. 310). Hindi sapat na pinagkakatiwalaan lang sila (Viray v. People, 2013).",
  },
  {
    when: (a) => a.trustAccess === "unsure",
    fact: "Kung dahil sa tiwala nila nahawakan ang gamit",
    effect:
      "Kung oo, at mapatunayang mataas ang tiwalang inabuso, maaaring Qualified Theft (Art. 310) na dalawang antas na mas mabigat. Hindi sapat na empleyado o pinagkatiwalaan lang sila (Viray v. People, 2013).",
  },
  {
    when: (a) => a.occasion === "unsure",
    fact: "Kung nangyari ito sa gitna ng sakuna o kaguluhan",
    effect: "Kung oo, Qualified Theft ito (Art. 310) at dalawang antas na mas mabigat ang parusa.",
  },
  {
    when: (a) => a.value === "unknown",
    fact: "Halaga ng nakuha",
    effect:
      "Ang halaga ang nagtatakda ng saklaw ng parusa (Art. 309). Kung hindi ito mapatunayan sa korte, maaaring ang pinakamababang saklaw (Art. 309, par. 6) ang ipataw (Merida v. People, 2008).",
  },
];

const theftMissing = (a: Answers): Missing[] =>
  theftMissingRules.filter((r) => r.when(a)).map(({ fact, effect }) => ({ fact, effect }));

// What the theft outcomes share. Steps may add to `conditions`, `caseRefs` and `review`;
// their order is the order shown on the results screen.
type TheftCase = {
  a: Answers;
  missing: Missing[];
  review: string[];
  conditions: string[];
  caseRefs: Source[];
};

// Facts that make it estafa or a civil loan rather than theft.
function redirectToEstafaOrLoan({ a, missing, review }: TheftCase): RuleResult {
  const juridical = a.possession === "juridical";
  return {
    ruleId: juridical ? "theft.redirect.estafa" : "theft.redirect.loan",
    status: "out-of-scope",
    barangay: false,
    headline: juridical ? "Maaaring Estafa, hindi pagnanakaw" : "Maaaring sibil na usapin o Estafa",
    provision: juridical ? "Art. 315, par. 1(b), Revised Penal Code" : "Art. 315, Revised Penal Code; Art. III, Sec. 20, 1987 Constitution",
    statusNote: "Ipinagkatiwala o ipinahiram mo ang gamit, kaya hindi ito karaniwang pagnanakaw.",
    explain: juridical
      ? {
          fil: "Dahil ipinagkatiwala mo ang gamit o pera para ibenta, ipambayad, o pangasiwaan nila, at hindi nila ito ibinigay o ibinalik, maaaring estafa ito (Art. 315, par. 1(b)) at hindi pagnanakaw. Sa assessment, piliin ang “Palitan” at ang Estafa para makita ang posibleng parusa.",
          en: "Because you entrusted the property or money to them to sell, pay with, or manage, and they did not hand it over or return it, this may be estafa (Art. 315, par. 1(b)) rather than theft. In the assessment, choose “Palitan” and then Estafa to see the possible penalty.",
          hil: "Tungod kay ginsalig mo sa ila ang butang ukon kuwarta agod ibaligya, ibayad, ukon dumalahan, kag wala nila ini ginhatag ukon ginbalik, mahimo nga estafa ini (Art. 315, par. 1(b)) kag indi pagpanakaw. Sa assessment, pilia ang “Palitan” kag ang Estafa agod makita ang posible nga silot.",
        }
      : {
          fil: "Kung hiniram o inutang ang gamit o pera, karaniwang sibil na usapin ang hindi pagbabalik nito, at walang makukulong dahil lang sa utang. Maaari itong maging estafa kung may panlilinlang. Sa assessment, piliin ang “Palitan” at ang Estafa para masuri ito.",
          en: "If the property or money was borrowed, failing to return it is usually a civil matter, and no one is imprisoned for debt alone. It may be estafa if there was deceit. In the assessment, choose “Palitan” and then Estafa to check.",
          hil: "Kon ginhulam ukon gin-utang ang butang ukon kuwarta, kasagaran sibil nga kaso ang indi pagbalik sini, kag wala sing may mapriso tungod lang sa utang. Mahimo ini nga estafa kon may pagpanglimbong. Sa assessment, pilia ang “Palitan” kag ang Estafa agod masusi ini.",
        },
    conditions: [
      juridical
        ? "Ibinigay para pangasiwaan nila → may juridical possession sila → maaaring estafa, hindi pagnanakaw (Chua-Burce v. CA)."
        : "Hiniram o inutang → hindi pagkuha nang walang pahintulot → hindi pagnanakaw.",
    ],
    legalBasis: {
      law: "Revised Penal Code",
      article: "Art. 315",
      amendment: "RA 10951 (2017), Sec. 85",
      sources: [sources.ra10951, ...(juridical ? [cases.chuaBurce] : [sources.constitution])],
    },
    nextSteps: [
      { title: "Gamitin ang pagsusuri para sa Estafa", detail: "Sa pahina ng pagsusuri, piliin ang “Palitan” at ang Estafa." },
      { title: "Itabi ang patunay ng pagkakatiwala", detail: "Kasunduan, resibo, o chat na nagpapakita kung para saan ibinigay ang gamit o pera." },
      ...legalAid,
    ],
    uncertainty: { missing, unsupported: [], review },
  };
}

function redirectToRobbery({ a, missing, review }: TheftCase): RuleResult {
  const violence = a.manner === "violence";
  return {
    ruleId: violence ? "theft.redirect.robbery.violence" : "theft.redirect.robbery.force",
    status: "out-of-scope",
    barangay: false,
    headline: "Maaaring Robbery, hindi pagnanakaw",
    provision: violence ? "Art. 293–294, Revised Penal Code" : "Art. 299 o 302, Revised Penal Code, ayon sa RA 10951",
    statusNote: "Hindi pa namin kinakalkula ang parusa para sa Robbery.",
    explain: violence
      ? {
          fil: "Kapag may dahas o pananakot sa tao, maaaring Robbery ito (Art. 293) at hindi pagnanakaw. Iba at mas mabigat ang parusa nito, at hindi pa namin ito kinakalkula. Hindi kami manghuhula; kumonsulta sa PAO o sa abogado.",
          en: "When there is violence against or intimidation of a person, this may be robbery (Art. 293), not theft. Its penalty is different and heavier, and we don't calculate it yet. We won't guess; please consult PAO or a lawyer.",
          hil: "Kon may kusog ukon pagpahadlok sa tawo, mahimo nga Robbery ini (Art. 293) kag indi pagpanakaw. Iban kag mas mabug-at ang silot sini, kag wala pa namon ini ginakwenta. Indi kami magtsamba; magpakonsulta sa PAO ukon sa abogado.",
        }
      : {
          fil: "Dahil pumasok sila sa bahay o gusali sa pamamagitan ng pagsira, o binuksan ang nakakandadong lalagyan sa loob nito, maaaring Robbery with force upon things ito (Art. 299 o 302) at hindi pagnanakaw. Hindi pa namin kinakalkula ang parusa nito; kumonsulta sa PAO o sa abogado.",
          en: "Because they broke in to enter a house or building, or forced open a locked receptacle inside it, this may be robbery with force upon things (Art. 299 or 302) rather than theft. We don't calculate its penalty yet; please consult PAO or a lawyer.",
          hil: "Tungod kay nagsulod sila sa balay ukon building paagi sa pagguba, ukon ginbuksan nila ang nakandaduhan nga sudlanan sa sulod sini, mahimo nga Robbery with force upon things ini (Art. 299 ukon 302) kag indi pagpanakaw. Wala pa namon ginakwenta ang silot sini; magpakonsulta sa PAO ukon sa abogado.",
        },
    conditions: [
      violence
        ? "May dahas o pananakot sa tao → maaaring Robbery (Art. 293), hindi pagnanakaw (Art. 308)."
        : a.forcePlace === "entry"
          ? "Sinira o pinuwersa para makapasok sa gusali → maaaring Robbery with force upon things (Art. 299(a) o 302)."
          : "Binuksan o tinangay ang nakakandadong lalagyan sa loob ng gusali → maaaring Robbery (Art. 299(b) o 302, blg. 4–5).",
    ],
    legalBasis: {
      law: "Revised Penal Code",
      article: violence ? "Art. 293" : "Art. 299 / Art. 302",
      amendment: violence ? undefined : "RA 10951 (2017), Secs. 79–80",
      sources: violence ? [sources.rpc] : [sources.ra10951_senate, sources.rpc, cases.jaranilla],
    },
    nextSteps: [
      {
        title: "Sagutan ang mga tanong tungkol sa Robbery",
        detail: "Sa assessment, piliin ang “Palitan” at ang Robbery para maitala ang mga pangyayari. Hindi kinakalkula ng KaBatas ang parusa, pero makikita mo ang artikulo at ang teksto nito.",
      },
      { title: "Magpa-blotter agad", detail: "Iulat sa pinakamalapit na himpilan ng pulis, lalo na kung may nasaktan." },
      { title: "Huwag galawin ang pinangyarihan", detail: "Kunan ng larawan ang sirang pinto, bintana, o kandado bago ayusin." },
      ...legalAid,
    ],
    uncertainty: { missing, unsupported: ["Hindi pa kinakalkula ang parusa para sa Robbery."], review },
  };
}

// Motor vehicles (RA 10883) and large cattle (PD 533).
function redirectToSpecialLaw({ a, missing, review }: TheftCase): RuleResult {
  const vehicle = a.kind === "vehicle";
  return {
    ruleId: vehicle ? "theft.redirect.carnapping" : "theft.redirect.cattle",
    status: "out-of-scope",
    barangay: false,
    headline: vehicle ? "Maaaring Carnapping, hindi pagnanakaw" : "Maaaring Cattle Rustling",
    provision: vehicle ? "RA 10883 (New Anti-Carnapping Act of 2016)" : "PD 533 (Anti-Cattle Rustling Law of 1974)",
    statusNote: vehicle
      ? "Ang pagkuha ng sasakyang de-motor ay sakop ng hiwalay na batas na hindi pa sakop ng KaBatas."
      : "Ang pagkuha ng malalaking hayop ay sakop ng hiwalay na batas na hindi pa sakop ng KaBatas.",
    explain: vehicle
      ? {
          fil: "Ang pagkuha ng sasakyang de-motor ay carnapping sa ilalim ng RA 10883, hindi pagnanakaw o qualified theft (People v. Bustinera, 2004). Mas mabigat ang parusa nito at hindi nakadepende sa halaga. Hindi pa ito sakop ng KaBatas; kumonsulta sa PAO o sa abogado.",
          en: "Taking a motor vehicle is carnapping under RA 10883, not theft or qualified theft (People v. Bustinera, 2004). Its penalty is heavier and does not depend on value. KaBatas doesn't cover it yet; please consult PAO or a lawyer.",
          hil: "Ang pagkuha sang salakyan nga may motor amo ang carnapping sa idalom sang RA 10883, indi pagpanakaw ukon qualified theft (People v. Bustinera, 2004). Mas mabug-at ang silot sini kag indi ini nagadepende sa balor. Wala pa ini nasakop sang KaBatas; magpakonsulta sa PAO ukon sa abogado.",
        }
      : {
          fil: "Ang pagkuha ng malalaking hayop gaya ng kalabaw, baka, o kabayo ay sakop ng Anti-Cattle Rustling Law (PD 533), na may sariling parusa anuman ang halaga. Hindi pa ito sakop ng KaBatas; kumonsulta sa PAO o sa abogado.",
          en: "Taking large cattle such as a carabao, cow, or horse is covered by the Anti-Cattle Rustling Law (PD 533), which sets its own penalty regardless of value. KaBatas doesn't cover it yet; please consult PAO or a lawyer.",
          hil: "Ang pagkuha sang dalagku nga sapat pareho sang karabaw, baka, ukon kabayo sakop sang Anti-Cattle Rustling Law (PD 533), nga may kaugalingon nga silot bisan ano pa ang balor. Wala pa ini nasakop sang KaBatas; magpakonsulta sa PAO ukon sa abogado.",
        },
    conditions: [
      vehicle
        ? "Sasakyang de-motor → carnapping (RA 10883, Sec. 3), hindi Art. 308–310."
        : "Malaking hayop → cattle rustling (PD 533, Sec. 2).",
    ],
    legalBasis: {
      law: vehicle ? "RA 10883" : "PD 533",
      article: vehicle ? "Sec. 3" : "Sec. 2 at 8",
      sources: vehicle ? [sources.ra10883, cases.bustinera] : [sources.pd533],
    },
    nextSteps: [
      { title: "Magpa-blotter agad", detail: "Iulat sa pulis kasama ang mga detalye ng sasakyan o hayop (plaka, rehistro, o marka)." },
      ...legalAid,
    ],
    uncertainty: {
      missing,
      unsupported: [vehicle ? "Hindi pa kinakalkula ang parusa sa RA 10883." : "Hindi pa kinakalkula ang parusa sa PD 533."],
      review: [
        ...review,
        vehicle
          ? "May mga sasakyang hindi sakop ng RA 10883 (hal. traktora para sa sakahan lang); hindi pa ito tinatanong dito."
          : "Ang ugnayan ng PD 533 at ng Art. 310 (na binabanggit din ang malalaking hayop) ay hindi pa nasusuri ng abogado.",
      ],
    },
  };
}

// Art. 332
function familyExempt({ missing, review, conditions, a }: TheftCase): RuleResult {
  return {
    ruleId: "theft.art332.exempt",
    status: "exempt",
    barangay: false,
    headline: "Maaaring walang kriminal na pananagutan, sibil lang",
    provision: "Art. 332, Revised Penal Code",
    statusNote: "Ayon sa Art. 332, sibil na pananagutan lang ang maaaring habulin sa ganitong relasyon.",
    explain: {
      fil: "Kapag ang kumuha ay asawa, magulang o lolo/lola, anak o apo, biyenan o manugang, o kapatid, bayaw, o hipag na kasama mo sa bahay, sinasabi ng Art. 332 na walang kriminal na pananagutan, sibil lang. Maaari mo pa ring bawiin ang gamit o ang halaga nito. Hindi sakop nito ang ibang taong tumulong sa pagkuha.",
      en: "When the person who took it is your spouse, parent or grandparent, child or grandchild, parent- or child-in-law, or a sibling or sibling-in-law living with you, Art. 332 provides no criminal liability, only civil liability. You can still recover the property or its value. This does not cover outsiders who took part.",
      hil: "Kon ang nagkuha imo asawa, ginikanan ukon lolo/lola, anak ukon apo, ugangan ukon umagad, ukon utod, bayaw, ukon hipag nga kaupod mo sa balay, suno sa Art. 332 wala sing kriminal nga responsibilidad, sibil lang. Mahimo mo gihapon bawion ang butang ukon ang bili sini. Indi sakop sini ang iban nga tawo nga nagbulig sa pagkuha.",
    },
    conditions: [
      ...conditions,
      a.offender === "sibling"
        ? "Kapatid, bayaw, o hipag na kasama sa bahay → Art. 332, blg. 3: walang kriminal, sibil lang."
        : "Asawa, magulang, anak, o kamag-anak sa parehong linya → Art. 332, blg. 1: walang kriminal, sibil lang.",
    ],
    legalBasis: { law: "Revised Penal Code", article: "Art. 332", sources: [sources.rpc] },
    nextSteps: [
      { title: "Subukang ayusin sa pamilya o barangay", detail: "Maaaring humingi ng tulong sa barangay para mamagitan." },
      ...legalAid,
    ],
    uncertainty: { missing, unsupported: [], review },
  };
}

// Art. 310. "Possible" ones need a court to find the confidence grave (Viray; Balicbalic).
function art310Circumstances({ a, review, conditions, caseRefs }: TheftCase) {
  const definite: LocalizedText[] = [];
  const possible: LocalizedText[] = [];
  if (a.offender === "servant") {
    definite.push(qualifierReason.servant);
    conditions.push("Kasambahay ang kumuha → Qualified Theft (Art. 310), kahit walang hiwalay na patunay ng pang-aabuso ng tiwala (People v. Mejares).");
    caseRefs.push(cases.mejares);
    review.push("Kung “kasambahay” (domestic servant) ang tao sa kahulugan ng Art. 310 ay nakadepende sa uri ng kanyang trabaho; ang korte ang magpapasya.");
  }
  if (a.consent === "entrusted" && a.possession === "material") {
    possible.push(qualifierReason.heldForOwner);
    review.push(
      "Pagtrato sa gamit na ipinahawak lang (material possession) bilang posibleng Qualified Theft: batay sa Chua-Burce v. CA at Reside v. People; ang korte ang magpapasya kung mataas ang tiwalang inabuso.",
    );
  }
  if (theftTrusted(a) && a.trustAccess === "yes") {
    possible.push(qualifierReason.trustAccess);
    caseRefs.push(cases.viray, cases.balicbalic);
    review.push(
      "Ang tanong tungkol sa tiwala at access ay batay sa Viray v. People at Balicbalic v. People; ang korte ang magpapasya kung “malubha” (grave) ang inabusong tiwala.",
    );
  }
  if (theftTrusted(a) && a.trustAccess === "no") {
    conditions.push("Hindi nila hawak ang gamit dahil sa tiwala → hindi grave abuse of confidence; hindi sapat na empleyado lang (Viray v. People).");
    caseRefs.push(cases.viray);
  }
  if (a.kind === "mail" || a.kind === "coconut" || a.kind === "fish") definite.push(qualifierReason[a.kind]);
  if (a.occasion === "yes") definite.push(qualifierReason.occasion);
  return { definite, possible };
}

// The Art. 309 penalty that Art. 310 would raise: for the conditions list, and for
// "if it is only simple theft" in the explanation.
function art309Base(value: string, bracket: Bracket | undefined): { base: string; fallback: LocalizedText } {
  if (bracket)
    return {
      base: `${bracket.clause}: ${bracket.penaltyName}`,
      fallback: {
        fil: `ang parusa ay ${formatRange(bracket.min, bracket.max, "fil")} na pagkakakulong (${bracket.clause})`,
        en: `the penalty is ${formatRange(bracket.min, bracket.max, "en")} of imprisonment (${bracket.clause})`,
        hil: `ang silot amo ang ${formatRange(bracket.min, bracket.max, "hil")} nga pagkapriso (${bracket.clause})`,
      },
    };
  if (value === "gt2.2m")
    return {
      base: "Art. 309, par. 1 (higit ₱2,200,000)",
      fallback: {
        fil: "hindi pa rin namin ito kinakalkula dahil higit ₱2,200,000 ang halaga",
        en: "we don't calculate it yet either, because the value exceeds ₱2,200,000",
        hil: "wala man namon ini ginakwenta tungod kay sobra ₱2,200,000 ang balor",
      },
    };
  return {
    base: "hindi pa matukoy dahil hindi alam ang halaga",
    fallback: {
      fil: "nakadepende ang parusa sa halaga, na hindi mo pa alam",
      en: "the penalty depends on the value, which you don't know yet",
      hil: "nagadepende ang silot sa balor, nga wala mo pa nahibaluan",
    },
  };
}

function qualifiedTheft(
  { a, missing, review, conditions, caseRefs }: TheftCase,
  bracket: Bracket | undefined,
  { definite, possible }: ReturnType<typeof art310Circumstances>,
): RuleResult {
  const onlyPossible = definite.length === 0;
  const reasons = joinLocalized([...definite, ...possible]);
  const { base, fallback } = art309Base(a.value, bracket);
  const tail = missing.length > 0 ? conditionalNote : { fil: "", en: "", hil: "" };
  return {
    ruleId: onlyPossible ? "theft.art310.possible" : "theft.art310.qualified",
    status: "unsupported",
    barangay: false,
    headline: "Maaaring Qualified Theft",
    provision: `Art. 310 (ayon sa BP 71) at ${bracket ? bracket.clause : "Art. 309"} (ayon sa RA 10951), Revised Penal Code`,
    statusNote: "Dalawang antas na mas mataas ang parusa kaysa sa Art. 309; hindi pa ito kinakalkula ng aming mga patakaran.",
    explain: onlyPossible
      ? {
          fil: `Maaaring qualified theft ito (Art. 310) dahil ${reasons.fil}, kung mapatunayang mataas ang tiwalang inabuso. Ang korte ang magpapasya nito; hindi sapat na empleyado o pinagkatiwalaan lang ang tao. Kung qualified theft, dalawang antas na mas mataas ang parusa, na hindi pa namin kinakalkula. Kung simpleng pagnanakaw lang, ${fallback.fil}. ${tail.fil} ${notGuaranteed.fil}`,
          en: `This may be qualified theft (Art. 310) because ${reasons.en}, if the trust abused is proven to be of a high degree. The court decides this; being an employee or a trusted person is not enough on its own. If it is qualified theft, the penalty is two degrees higher, which we don't calculate yet. If it is simple theft, ${fallback.en}. ${tail.en} ${notGuaranteed.en}`,
          hil: `Mahimo nga qualified theft ini (Art. 310) tungod kay ${reasons.hil}, kon mapamatud-an nga mataas ang pagsalig nga ginabusohan. Ang korte ang magadesisyon sini; indi bastante nga empleyado ukon ginsaligan lang ang tawo. Kon qualified theft, duha ka ang-ang nga mas mataas ang silot, nga wala pa namon ginakwenta. Kon simple nga pagpanakaw lang, ${fallback.hil}. ${tail.hil} ${notGuaranteed.hil}`,
        }
      : {
          fil: `Qualified theft ito (Art. 310) dahil ${reasons.fil}. Sa qualified theft, dalawang antas na mas mataas ang parusa kaysa sa itinakda ng Art. 309 para sa parehong halaga. Hindi pa kinakalkula ng aming mga patakaran ang eksaktong saklaw nito, kaya wala kaming ipinapakitang bilang. ${tail.fil} ${notGuaranteed.fil}`,
          en: `This would be qualified theft (Art. 310) because ${reasons.en}. For qualified theft, the penalty is two degrees higher than what Art. 309 sets for the same value. Our rules don't calculate that exact range yet, so we show no numbers. ${tail.en} ${notGuaranteed.en}`,
          hil: `Qualified theft ini (Art. 310) tungod kay ${reasons.hil}. Sa qualified theft, duha ka ang-ang nga mas mataas ang silot sang sa ginatakda sang Art. 309 para sa amo man nga balor. Wala pa ginakwenta sang amon mga pagsulundan ang eksakto nga saklaw sini, gani wala kami sing ginapakita nga numero. ${tail.hil} ${notGuaranteed.hil}`,
        },
    conditions: [
      ...conditions,
      `Batayang parusa sa Art. 309 (bago itaas): ${base}.`,
      "Art. 310 → itataas nang dalawang antas ang batayang parusa.",
      ...(onlyPossible && bracket
        ? [`Kung hindi mapatunayang mataas ang tiwalang inabuso: simpleng pagnanakaw, ${formatRange(bracket.min, bracket.max)} (${bracket.clause}).`]
        : []),
    ],
    legalBasis: theftBasis(
      `Art. 308 (kahulugan), ${bracket ? bracket.clause : "Art. 309"} (batayang parusa), Art. 310 (qualified theft)`,
      caseRefs,
      true,
    ),
    nextSteps: [
      { title: "Itabi ang patunay ng tiwala o trabaho", detail: "Kontrata, ID, susi, o listahan ng hawak nilang pera o gamit." },
      { title: "Itabi ang patunay ng halaga", detail: "Resibo o dokumento. Hindi sapat sa korte ang tantiya lang." },
      { title: "Magpa-blotter", detail: "Iulat sa pinakamalapit na himpilan ng pulis at humingi ng kopya ng blotter." },
      ...legalAid,
    ],
    uncertainty: {
      missing,
      unsupported: [art310Unsupported, ...(a.value === "gt2.2m" ? ["Hindi pa kinakalkula ang dagdag na parusa para sa halagang higit ₱2,200,000 (Art. 309, par. 1)."] : [])],
      review,
    },
  };
}

// Above ₱2.2M: the yearly increment is not computed.
function theftAboveTopBracket({ missing, review, conditions, caseRefs }: TheftCase): RuleResult {
  const conditional = missing.length > 0;
  return {
    ruleId: "theft.art309.p1.excess",
    status: "unsupported",
    barangay: false,
    headline: "Maaaring pagnanakaw na higit ₱2,200,000",
    provision: "Art. 309, par. 1, Revised Penal Code, ayon sa RA 10951",
    statusNote: "May dagdag na isang taon kada ₱1,000,000 na lampas, hanggang 20 taon. Hindi pa ito kinakalkula ng aming mga patakaran.",
    explain: {
      fil: `Maaaring pagnanakaw ito (Art. 308). Dahil higit ₱2,200,000 ang halaga, ang parusa ay ang maximum period ng parusang itinakda sa Art. 309, par. 1, dagdag ang isang taon kada ₱1,000,000 na lampas, pero hindi lalampas sa 20 taon. Hindi pa namin kinakalkula ang dagdag na ito, kaya wala kaming ipinapakitang bilang. ${conditional ? conditionalNote.fil : ""} ${notGuaranteed.fil}`,
      en: `This may be theft (Art. 308). Because the value exceeds ₱2,200,000, the penalty is the maximum period of the penalty in Art. 309, par. 1, plus one year for each additional ₱1,000,000, up to 20 years in total. We don't calculate that increment yet, so we show no numbers. ${conditional ? conditionalNote.en : ""} ${notGuaranteed.en}`,
      hil: `Mahimo nga pagpanakaw ini (Art. 308). Tungod kay sobra ₱2,200,000 ang balor, ang silot amo ang maximum period sang silot sa Art. 309, par. 1, dugang ang isa ka tuig kada ₱1,000,000 nga sobra, pero indi maglampas sa 20 ka tuig. Wala pa namon ginakwenta ini nga dugang, gani wala kami sing ginapakita nga numero. ${conditional ? conditionalNote.hil : ""} ${notGuaranteed.hil}`,
    },
    conditions: [...conditions, "Halagang higit ₱2,200,000 → Art. 309, par. 1, may dagdag kada ₱1,000,000."],
    legalBasis: theftBasis("Art. 308 (kahulugan), Art. 309, par. 1 (parusa)", caseRefs),
    nextSteps: [{ title: "Itabi ang patunay ng halaga", detail: "Resibo, appraisal, o dokumento. Hindi sapat sa korte ang tantiya lang." }, ...legalAid],
    uncertainty: {
      missing,
      unsupported: ["Hindi pa kinakalkula ang dagdag na isang taon kada ₱1,000,000 na lampas sa ₱2,200,000 (Art. 309, par. 1)."],
      review,
    },
  };
}

function theftValueUnknown({ missing, review, conditions, caseRefs }: TheftCase): RuleResult {
  caseRefs.push(cases.merida);
  return {
    ruleId: "theft.art309.table",
    status: "table",
    barangay: false,
    headline: "Maaaring pagnanakaw",
    provision: "Art. 308–309, Revised Penal Code, ayon sa RA 10951",
    table: theftBrackets.map(({ label, penaltyName, min, max }) => ({ label, penaltyName, min, max })),
    statusNote: "Nakadepende ang parusa sa halaga. Narito ang lahat ng saklaw.",
    explain: {
      fil: `Maaaring pagnanakaw ito (Art. 308), pero nakadepende ang parusa sa halaga ng nakuha. Narito ang lahat ng saklaw ng Art. 309. Kapag nalaman mo ang halaga, balikan ang tanong at piliin ito para makita ang iisang saklaw. Kung hindi mapatunayan ang halaga sa korte, maaaring ang pinakamababang saklaw (Art. 309, par. 6) ang ipataw. ${notGuaranteed.fil}`,
      en: `This may be theft (Art. 308), but the penalty depends on the value taken. Here are all the ranges under Art. 309. Once you know the value, go back to that question and select it to see a single range. If the value is not proven in court, the lowest range (Art. 309, par. 6) may be imposed. ${notGuaranteed.en}`,
      hil: `Mahimo nga pagpanakaw ini (Art. 308), pero ang silot nagadepende sa balor sang ginkuha. Ari ang tanan nga saklaw sang Art. 309. Kon mahibaluan mo na ang balor, balikan ang pamangkot kag pilion ini agod makita ang isa lang ka saklaw. Kon indi mapamatud-an ang balor sa korte, mahimo nga ang pinakamanubo nga saklaw (Art. 309, par. 6) ang ipatuman. ${notGuaranteed.hil}`,
    },
    conditions: [...conditions, "Hindi alam ang halaga → ipinapakita ang lahat ng saklaw ng Art. 309."],
    legalBasis: theftBasis("Art. 308 (kahulugan), Art. 309 (parusa)", caseRefs),
    nextSteps: [
      { title: "Alamin ang halaga", detail: "Hanapin ang resibo, presyo sa tindahan, o patunay ng halaga noong nawala ito. Hindi sapat sa korte ang tantiya lang." },
      { title: "Magpa-blotter", detail: "Iulat sa pinakamalapit na himpilan ng pulis." },
      ...legalAid,
    ],
    uncertainty: { missing, unsupported: [], review },
  };
}

// A single Art. 309 range.
function simpleTheft({ a, missing, review, conditions, caseRefs }: TheftCase, bracket: Bracket): RuleResult {
  const conditional = missing.length > 0;
  const barangay = bracket.barangayEligible && a.sameCity === "yes";
  const range = (lang: "fil" | "en" | "hil") => formatRange(bracket.min, bracket.max, lang);
  return {
    ruleId: bracket.ruleId,
    status: "penalty",
    barangay,
    headline: "Maaaring pagnanakaw",
    provision: `${bracket.clause}, Revised Penal Code, ayon sa RA 10951`,
    penalty: { name: bracket.penaltyName, min: bracket.min, max: bracket.max, condition: `Halagang ${bracket.label}` },
    explain: {
      fil: `Batay sa mga sagot mo, maaaring pagnanakaw ito (Art. 308): kinuha ang gamit ng iba nang walang pahintulot, at walang dahas, pananakot, o pagsira para makapasok. Dahil ang halaga ay ${bracket.label}, ang parusang itinakda ng ${bracket.clause} (ayon sa RA 10951) ay ${range("fil")} na pagkakakulong. ${conditional ? conditionalNote.fil : ""} ${notGuaranteed.fil}`,
      en: `Based on your answers, this may be theft (Art. 308): someone else's property was taken without consent, and without violence, intimidation, or force to get in. Because the value is ${localizeBracketText(bracket.label, "en")}, the penalty set by ${bracket.clause} (as amended by RA 10951) is ${range("en")} of imprisonment. ${conditional ? conditionalNote.en : ""} ${notGuaranteed.en}`,
      hil: `Pasad sa imo mga sabat, mahimo nga pagpanakaw ini (Art. 308): ginkuha ang butang sang iban nga wala sing pahanugot, kag wala sing kusog, pagpahadlok, ukon pagguba agod makasulod. Tungod kay ang balor ${localizeBracketText(bracket.label, "hil")}, ang silot nga ginatakda sang ${bracket.clause} (suno sa RA 10951) amo ang ${range("hil")} nga pagkapriso. ${conditional ? conditionalNote.hil : ""} ${notGuaranteed.hil}`,
    },
    conditions: [...conditions, `Halagang ${bracket.label} → ${bracket.clause}.`, ...(barangay ? [barangayCondition] : [])],
    legalBasis: theftBasis(`Art. 308 (kahulugan), ${bracket.clause} (parusa)`, [...caseRefs, ...(barangay ? [sources.lgc] : [])]),
    nextSteps: [
      barangay
        ? barangayStep
        : { title: "Magpa-blotter", detail: "Iulat sa pinakamalapit na himpilan ng pulis at humingi ng kopya ng blotter." },
      { title: "Itabi ang patunay ng halaga", detail: "Resibo, larawan ng gamit, o anumang patunay ng pagmamay-ari. Hindi sapat sa korte ang tantiya lang." },
      { title: "Ilista ang mga saksi", detail: "Pangalan at contact ng mga nakakita, kung mayroon." },
      ...legalAid,
    ],
    uncertainty: {
      missing: [...missing, ...barangayMissing(a)],
      unsupported:
        bracket.value === "le500"
          ? ["Hindi pa isinasaalang-alang ang mas magaang parusa ng Art. 309, par. 7–8 (hal. kung dahil sa gutom o kahirapan, o pagkuha ng ani sa bakuran ng iba)."]
          : [],
      review,
    },
  };
}

// The order matters: another offense first, then Art. 332, then Art. 310, then the Art. 309 bracket.
function assessTheft(a: Answers): RuleResult {
  const c: TheftCase = { a, missing: theftMissing(a), review: [], conditions: [], caseRefs: [cases.valenzuela] };
  const { conditions, caseRefs, review } = c;
  if (a.owner === "shared") {
    caseRefs.push(cases.pitog);
    review.push(
      "Pinagsasaluhan o pinagtatalunang pag-aari: ang Pit-og v. People (1990) ay tungkol sa akusadong naniwalang kanya ang gamit, hindi mismo sa co-ownership.",
    );
  }

  if (theftEndsAtConsent(a)) return redirectToEstafaOrLoan(c);
  if (theftIsRobbery(a)) return redirectToRobbery(c);
  if (theftIsSpecialLaw(a)) return redirectToSpecialLaw(c);

  conditions.push(
    a.consent === "entrusted"
      ? "Ipinahawak lang para sa iyo at hindi ibinalik → pagnanakaw, hindi estafa (Chua-Burce v. CA; Reside v. People)."
      : "Walang dahas, pananakot, o pagsira para makapasok → pagnanakaw (Art. 308), hindi Robbery.",
  );
  if (a.manner === "found") conditions.push("Napulot at hindi isinauli → pagnanakaw (Art. 308, ikalawang talata, blg. 1).");
  if (a.manner === "force" && a.forcePlace === "outside") {
    conditions.push("Pinuwersa sa labas nang hindi pumapasok sa gusali → pagnanakaw pa rin, hindi Robbery (People v. Jaranilla).");
    caseRefs.push(cases.jaranilla);
  }
  if (theftHeldForOwner(a)) caseRefs.push(cases.chuaBurce, cases.reside);

  if (theftIsExempt(a)) return familyExempt(c);
  if (a.offender === "relative") conditions.push("Ibang kamag-anak (hal. pinsan, tito) → hindi sakop ng Art. 332.");
  if (a.offender === "sibling" && a.livingTogether === "no")
    conditions.push("Kapatid, bayaw, o hipag na hindi kasama sa bahay → hindi sakop ng Art. 332.");

  const circumstances = art310Circumstances(c);
  const bracket = theftBrackets.find((b) => b.value === a.value);
  if (circumstances.definite.length + circumstances.possible.length > 0) return qualifiedTheft(c, bracket, circumstances);

  if (a.trusted !== "unsure" && a.trustAccess !== "unsure" && a.occasion !== "unsure" && a.possession !== "unsure")
    conditions.push("Walang qualifying circumstance ng Art. 310 sa mga sagot mo → hindi Qualified Theft.");

  if (a.value === "gt2.2m") return theftAboveTopBracket(c);
  if (!bracket) return theftValueUnknown(c);
  return simpleTheft(c, bracket);
}

// Listed in docs/legal-review/estafa.md.
const estafaReview = {
  trust: [
    "Itinuturing na estafa sa ilalim ng Art. 315, par. 1(b) ang perang o gamit na ipinagkatiwala para sa tiyak na layunin.",
    "Hindi pa tinatanong kung ipinahawak lang ito para sa iyo (na maaaring pagnanakaw) o ipinagkatiwala para pangasiwaan nila (estafa).",
  ],
  deceit: [
    "Itinuturing na Art. 315, par. 2(a) ang lahat ng uri ng panlilinlang; hindi pa pinaghihiwalay ang ibang paraan ng estafa.",
  ],
  demand: "Ang paniningil ay itinuturing na ebidensya lang at hindi nagbabago sa saklaw ng parusa.",
  table: "Hindi pa nakasaad kung aling saklaw ang ipapataw kapag hindi napatunayan ang halaga.",
  loan: "Itinuturing na sibil na usapin ang pautang. Kung may panlilinlang noong humiram, maaari itong maging estafa (Art. 315, par. 2(a)).",
  check: "Hindi pa nasusuri kung paano dapat ipaliwanag ang pagkakaiba ng BP 22 at ng Art. 315, par. 2(d).",
  excess: "Ang dagdag na parusa para sa halagang higit ₱4,400,000 ay hindi pa kinakalkula at hindi pa nasusuri ng abogado.",
};

// An unpaid loan alone is not estafa. Bounced checks (BP 22) are not covered.
function assessEstafa(a: Answers): RuleResult {
  if (a.mode === "check") {
    return {
      ruleId: "estafa.redirect.check",
      status: "out-of-scope",
      barangay: false,
      headline: "Maaaring BP 22 o Estafa sa tseke",
      provision: "BP 22 at/o Art. 315, par. 2(d), Revised Penal Code",
      statusNote: "Hindi pa sakop ng KaBatas ang mga kaso ng tsekeng tumalbog.",
      explain: outOfScopeExplanation(
        {
          fil: "kaso sa ilalim ng BP 22 o estafa sa tseke",
          en: "a case under BP 22 or estafa by check",
          hil: "kaso sa idalom sang BP 22 ukon estafa sa tseke",
        },
        "BP 22; Art. 315, par. 2(d)",
      ),
      conditions: ["Tsekeng tumalbog → may hiwalay na batas (BP 22) at probisyon (Art. 315, par. 2(d))."],
      legalBasis: { law: "Revised Penal Code; Batas Pambansa Blg. 22", article: "Art. 315, par. 2(d)", amendment: "RA 10951 (2017), Sec. 85", sources: [sources.ra10951] },
      nextSteps: [
        { title: "Itabi ang tseke at bank notice", detail: "Ang orihinal na tseke at ang abiso ng bangko kung bakit tumalbog." },
        ...legalAid,
      ],
      uncertainty: { missing: [], unsupported: [], review: [estafaReview.check] },
    };
  }

  if (a.mode === "loan") {
    const barangay = a.sameCity === "yes";
    return {
      ruleId: "estafa.civil.loan",
      status: "civil",
      barangay,
      headline: "Maaaring sibil na usapin lang",
      provision: "Art. III, Sec. 20, 1987 Constitution",
      statusNote: "Walang makukulong dahil lang sa utang. Maaari pa ring singilin ang pera.",
      explain: {
        fil: "Kung pautang lang ito at walang panlilinlang noong ibinigay ang pera, karaniwang sibil na usapin ito at hindi estafa. Ayon sa Konstitusyon, walang makukulong dahil lang sa utang. Maaari mo pa ring singilin ang pera sa barangay o sa korte (hal. small claims).",
        en: "If this was only a loan and there was no deceit when the money was handed over, it is usually a civil matter, not estafa. Under the Constitution, no one is imprisoned for debt. You can still collect the money through the barangay or the courts (e.g., small claims).",
        hil: "Kon pautang lang ini kag wala sing pagpanglimbong sang ginhatag ang kuwarta, kasagaran sibil nga kaso ini kag indi estafa. Suno sa Konstitusyon, wala sing may mapriso tungod lang sa utang. Mahimo mo gihapon singgilon ang kuwarta paagi sa barangay ukon sa korte (pananglitan, small claims).",
      },
      conditions: [
        "Pautang na walang panlilinlang → hindi estafa ang simpleng hindi pagbabayad.",
        "Walang pagkakakulong dahil sa utang (Konstitusyon, Art. III, Sec. 20).",
        ...(barangay ? [sameCityCondition] : []),
      ],
      legalBasis: {
        law: "1987 Constitution",
        article: "Art. III, Sec. 20",
        sources: [sources.constitution, ...(barangay ? [sources.lgc] : [])],
      },
      nextSteps: [
        {
          title: "Magpadala ng nakasulat na paniningil",
          detail: a.demand === "written" ? "Naisagawa mo na ito — itabi ang kopya." : "Text, chat, o sulat na may halaga at petsa ng pagbabayad.",
        },
        ...(barangay
          ? [{ title: "Dumulog sa barangay", detail: "Para sa pagkakasundo bago dumulog sa korte (RA 7160, Sec. 408)." }]
          : []),
        { title: "Small claims sa korte", detail: "Para sa paniningil ng pera, kung hindi naayos sa usapan o barangay." },
        ...legalAid,
      ],
      uncertainty: { missing: barangayMissing(a), unsupported: [], review: [estafaReview.loan] },
    };
  }

  // The increment above the top bracket is not computed.
  if (a.amount === "gt4.4m") {
    return {
      ruleId: "estafa.art315.1st.excess",
      status: "unsupported",
      barangay: false,
      headline: "Maaaring Estafa na higit ₱4,400,000",
      provision: "Art. 315, 1st, Revised Penal Code, ayon sa RA 10951",
      statusNote: "May dagdag na isang taon kada ₱2,000,000 na lampas, hanggang 20 taon. Hindi pa ito kinakalkula ng sistema.",
      explain: outOfScopeExplanation(
        {
          fil: "estafa na may napakalaking halaga",
          en: "high-value estafa",
          hil: "estafa nga daku gid ang balor",
        },
        "Art. 315, 1st",
      ),
      conditions: ["Halagang higit ₱4,400,000 → Art. 315, 1st, may dagdag kada ₱2,000,000."],
      legalBasis: { law: "Revised Penal Code", article: "Art. 315, 1st", amendment: "RA 10951 (2017), Sec. 85", sources: [sources.ra10951] },
      nextSteps: [...legalAid],
      uncertainty: {
        missing: [],
        unsupported: ["Hindi pa kinakalkula ang dagdag na isang taon kada ₱2,000,000 na lampas sa ₱4,400,000 (Art. 315, 1st)."],
        review: [estafaReview.excess],
      },
    };
  }

  const modeReview = [...(a.mode === "trust" ? estafaReview.trust : estafaReview.deceit), estafaReview.demand];
  const modeClause = a.mode === "trust" ? "Art. 315, par. 1(b)" : "Art. 315, par. 2(a)";
  const modeCondition =
    a.mode === "trust"
      ? "Ipinagkatiwala para sa tiyak na layunin → maaaring estafa sa pang-aabuso ng tiwala (Art. 315, par. 1(b))."
      : "Nagbigay dahil sa kasinungalingan → maaaring estafa sa panlilinlang (Art. 315, par. 2(a)).";

  if (a.amount === "unknown") {
    return {
      ruleId: "estafa.art315.table",
      status: "table",
      barangay: false,
      headline: "Maaaring Estafa",
      provision: `${modeClause}, Revised Penal Code, ayon sa RA 10951`,
      table: estafaBrackets.map(({ label, penaltyName, min, max }) => ({ label, penaltyName, min, max })),
      statusNote: "Nakadepende ang parusa sa halaga. Narito ang lahat ng saklaw.",
      explain: {
        fil: "Nakadepende ang parusa sa halagang sangkot. Narito ang mga saklaw ayon sa Art. 315. Kapag nalaman mo ang halaga, balikan at piliin ito para makita ang iisang saklaw.",
        en: "The penalty depends on the amount involved. Here are the ranges under Art. 315. Once you know the amount, go back and select it to see a single range.",
        hil: "Ang silot nagadepende sa kantidad. Ari ang mga saklaw suno sa Art. 315. Kon mahibaluan mo na ang kantidad, balikan kag pilion ini agod makita ang isa lang ka saklaw.",
      },
      conditions: [modeCondition, "Hindi alam ang halaga → ipinapakita ang lahat ng saklaw ng Art. 315."],
      legalBasis: { law: "Revised Penal Code", article: modeClause, amendment: "RA 10951 (2017), Sec. 85", sources: [sources.ra10951] },
      nextSteps: [
        { title: "Tipunin ang patunay ng halaga", detail: "Resibo, bank transfer, o chat na nagpapakita ng halaga." },
        ...legalAid,
      ],
      uncertainty: {
        missing: [{ fact: "Halagang sangkot", effect: "Ang halaga ang nagtatakda ng saklaw ng parusa sa Art. 315." }],
        unsupported: [],
        review: [...modeReview, estafaReview.table],
      },
    };
  }

  const bracket = estafaBrackets.find((b) => b.value === a.amount)!;
  const barangay = bracket.barangayEligible && a.sameCity === "yes";
  return {
    ruleId: bracket.ruleId,
    status: "penalty",
    barangay,
    headline: "Maaaring Estafa",
    provision: `${modeClause} at ${bracket.clause}, Revised Penal Code, ayon sa RA 10951`,
    penalty: { name: bracket.penaltyName, min: bracket.min, max: bracket.max, condition: `Halagang ${bracket.label}` },
    explain: penaltyExplanation(offenses.estafa.name, bracket, modeClause),
    conditions: [
      modeCondition,
      `Halagang ${bracket.label} → ${bracket.clause}.`,
      a.demand === "none"
        ? "Wala pang paniningil → hindi nito binabago ang saklaw, pero mahalagang ebidensya ang paniningil."
        : "May paniningil na → mahalagang ebidensya; hindi nito binabago ang saklaw.",
      ...(barangay ? [barangayCondition] : []),
    ],
    legalBasis: {
      law: "Revised Penal Code",
      article: `${modeClause} (paraan), ${bracket.clause} (parusa)`,
      amendment: "RA 10951 (2017), Sec. 85",
      sources: [sources.ra10951, ...(barangay ? [sources.lgc] : [])],
    },
    nextSteps: [
      ...(barangay ? [barangayStep] : []),
      {
        title: a.demand === "written" ? "Itabi ang nakasulat na paniningil" : "Magpadala ng nakasulat na paniningil",
        detail: "Text, chat, email, o sulat na may halaga at petsa — mahalagang ebidensya ito.",
      },
      { title: "Tipunin ang patunay", detail: "Resibo, bank transfer, kasunduan, o chat na nagpapakita ng usapan." },
      ...legalAid,
    ],
    uncertainty: { missing: barangayMissing(a), unsupported: [], review: modeReview },
  };
}

// Robbery (Arts. 293–302): the facts and a referral, never a penalty. There is no bracket table, no
// peso threshold and no penalty name or duration anywhere in this section. Article and paragraph
// numbers come only from Chloe's research pack (docs/legal-review/robbery.md).

const robberyUnsupported = "Hindi kinakalkula ng KaBatas ang parusa sa Robbery; kailangan muna ang pagsusuri ng abogado.";

const robberyNotComputed: LocalizedText = {
  fil: "Hindi kinakalkula ng KaBatas ang parusa sa Robbery, kaya wala kaming ipinapakitang parusa. Kumonsulta sa PAO o sa abogado.",
  en: "KaBatas does not compute the penalty for robbery, so we show no penalty. Please consult PAO or a lawyer.",
  hil: "Indi ginakwenta sang KaBatas ang silot sa Robbery, gani wala kami ginapakita nga silot. Magpakonsulta sa PAO ukon sa abogado.",
};

// Art. 294's text includes the death penalty; RA 9346 prohibits it.
const deathPenaltyNote: LocalizedText = {
  fil: "Paalala: kahit nakasulat ang parusang kamatayan sa teksto ng Art. 294, ipinagbabawal ito ng RA 9346.",
  en: "Note: although the text of Art. 294 mentions the death penalty, RA 9346 prohibits it.",
  hil: "Paalala: bisan nakasulat ang silot nga kamatayon sa teksto sang Art. 294, ginadumilian ini sang RA 9346.",
};

const robberyMissingFacts: Record<string, Missing> = {
  harm: {
    fact: "Kung may namatay, malubhang nasaktan, o inabuso nang sekswal",
    effect: "Kung oo, hindi namin susuriin ang kaso at abogado na ang dapat tumingin.",
  },
  owner: {
    fact: "Kung kanino ang gamit",
    effect: "Ang Robbery ay tungkol sa gamit na pag-aari ng iba (Art. 293).",
  },
  consent: {
    fact: "Kung may pahintulot sa pagkuha o paghawak",
    effect: "Hindi Robbery ang pagkuha nang may tunay na pahintulot, pero maaaring walang tunay na pahintulot kung dahil sa pananakot (Art. 293).",
  },
  manner: {
    fact: "Kung paano nakuha ang gamit",
    effect: "Kailangan ng dahas, pananakot, o pagpuwersa sa bagay para maging Robbery (Art. 293).",
  },
  hurt: {
    fact: "Kung may nasaktan sa pagkuha",
    effect: "Ang dahas sa tao ay isa sa mga paraan para maging Robbery (Art. 293).",
  },
  threat: {
    fact: "Kung may nagbanta o nagpatakot",
    effect: "Ang pananakot sa tao ay isa sa mga paraan para maging Robbery (Art. 293).",
  },
  weapon: {
    fact: "Kung may ipinakita o ginamit na sandata",
    effect: "Maaaring ipakita nito kung may pananakot; hindi ito nagpapasya nang mag-isa.",
  },
  timing: {
    fact: "Kung kailan nangyari ang dahas o pananakot kaugnay ng pagkuha",
    effect: "Kailangang kaugnay ng pagkuha ang dahas o pananakot (Art. 293).",
  },
  entry: {
    fact: "Kung paano sila nakapasok sa bahay o gusali",
    effect: "Ang paraan ng pagpasok ay kondisyon sa Art. 299 at 302.",
  },
  receptacle: {
    fact: "Kung may nakakandado o selyadong lalagyang pinilit na buksan o tinangay",
    effect: "Ang pagsira o pagtangay sa nakakandadong lalagyan ay kondisyon sa Art. 299 at 302.",
  },
};

const robberyReview = {
  art294Text:
    "Art. 294: ang teksto ay mula sa RA 7659, Sec. 9 (Supreme Court E-Library), na pumalit sa buong artikulo. Hindi kasama ang proviso ng PD 767. Kailangang kumpirmahin ito ng abogado.",
  art299Wording:
    "Art. 299(b), blg. 2: “forced open” ang nasa Senate PDF ng RA 10951, na siyang ginamit; “forced upon” ang nasa Lawphil. Kailangang kumpirmahin ng abogado na tugma ito sa enrolled Act.",
  buildingType:
    "Hindi itinatanong ang uri ng gusali (tirahan, pampublikong gusali, simbahan, ibang pribadong gusali). Ito ang naghihiwalay sa Art. 299 at 302, at nakakaapekto lang sa parusa.",
  injury:
    "May nasaktan: hindi inuuri ng KaBatas ang uri ng pinsala. Kailangang tingnan ng abogado kung saang talata ng Art. 294 ito papasok.",
  consent:
    "Ibinigay o ipinahawak mismo ang gamit: kung dahil ito sa pananakot, maaari pa ring Robbery. Hindi tinatawag na pahintulot ang ibinigay dahil sa takot, pero abogado ang magpapasya.",
  shared:
    "Pinagsasaluhan o pinagtatalunang pag-aari: hindi pa malinaw kung “pag-aari ng iba” ito (Art. 293) at kung may layuning makinabang.",
  weapon:
    "May sandata: hindi pa tiyak sa aming mga patakaran kung ano ang bibilangin na “armado”, at kung paano kung magkasalungat ang kuwento.",
  after:
    "Ang dahas pagkatapos makuha ang gamit (hal. habang tumatakas): hindi namin pinagpapasyahan kung kaugnay pa ito ng pagkuha.",
};

type ForceCircumstance = { fact: string; articles: string };

const robberyForceCircumstances: Record<string, ForceCircumstance> = {
  opening: { fact: "Pumasok sa butas o daang hindi para sa pasukan o labasan", articles: "Art. 299(a), blg. 1 o Art. 302, blg. 1" },
  broke: { fact: "Sinira ang pader, bubong, sahig, pinto, o bintana", articles: "Art. 299(a), blg. 2 o Art. 302, blg. 2" },
  falsekey: { fact: "Gumamit ng pekeng susi, panungkit, o katulad na kasangkapan", articles: "Art. 299(a), blg. 3 o Art. 302, blg. 3" },
  pretend: { fact: "Nagpanggap na may awtoridad, o gumamit ng gawa-gawang pangalan", articles: "Art. 299(a), blg. 4" },
  broken: { fact: "Sinira o pinuwersang buksan ang nakakandadong lalagyan", articles: "Art. 299(b), blg. 1 o Art. 302, blg. 4" },
  carried: { fact: "Tinangay ang nakakandadong lalagyan para buksan sa ibang lugar", articles: "Art. 299(b), blg. 2 o Art. 302, blg. 5" },
};

const robberySteps = (serious: boolean): NextStep[] => [
  ...(serious
    ? [
        {
          title: "Kung may panganib o nasaktan, tumawag sa 911",
          detail: "Humingi ng tulong medikal at ng pulis. Kung may inabuso nang sekswal, hanapin ang Women and Children Protection Desk ng pulis o ang DSWD.",
        },
      ]
    : []),
  {
    title: "Magpa-blotter agad",
    detail: "Iulat sa pinakamalapit na himpilan ng pulis, lalo na kung may nasaktan o nagbanta.",
  },
  {
    title: "Itabi ang ebidensya at huwag galawin ang pinangyarihan",
    detail: "Kunan ng larawan ang sirang pinto, bintana, o kandado bago ayusin, at itabi ang mga mensahe at resibo.",
  },
  ...legalAid,
];

function assessRobbery(a: Answers): RuleResult {
  const unsure = Object.keys(a).filter((q) => a[q] === "unsure" && robberyMissingFacts[q]);
  const missing = unsure.map((q) => robberyMissingFacts[q]);
  const review: string[] = [];

  if (a.harm === "yes" || a.harm === "unsure") {
    const unsureHarm = a.harm === "unsure";
    return {
      ruleId: unsureHarm ? "robbery.referral.serious-harm-unsure" : "robbery.referral.serious-harm",
      status: "unsupported",
      barangay: false,
      headline: "Hindi namin sinusuri ito: kailangan ang abogado",
      provision: "Art. 293 at Art. 294, Revised Penal Code",
      statusNote: "Hindi kinakalkula: kailangan ang pagsusuri ng abogado.",
      explain: unsureHarm
        ? {
            fil: `Dahil hindi sigurado kung may namatay, malubhang nasaktan, o inabuso nang sekswal, hindi namin susuriin ang kasong ito. Maaaring pumapasok ito sa Robbery (Art. 293 at 294), pero abogado ang dapat tumingin. Hindi kami magbibigay ng parusa. Lumapit sa PAO o sa abogado, sa pulis, at sa mga tulong na nasa ibaba. ${deathPenaltyNote.fil}`,
            en: `Because it isn't certain whether someone died, was seriously hurt, or was sexually abused, we won't assess this case. It may fall under robbery (Art. 293 and 294), but a lawyer should look at it. We won't give a penalty. Please go to PAO or a lawyer, the police, and the support listed below. ${deathPenaltyNote.en}`,
            hil: `Tungod kay indi sigurado kon may napatay, grabe nga nasakitan, ukon ginsekswal nga ginpang-abuso, indi namon susihon ini nga kaso. Mahimo nga mapasakop ini sa Robbery (Art. 293 kag 294), pero abogado ang dapat magtan-aw. Indi kami maghatag sang silot. Lapit sa PAO ukon sa abogado, sa pulis, kag sa mga bulig sa ubos. ${deathPenaltyNote.hil}`,
          }
        : {
        fil: `Dahil may namatay, malubhang nasaktan, o inabuso nang sekswal, hindi namin susuriin ang kasong ito. Maaaring pumapasok ito sa Robbery (Art. 293 at 294), pero abogado ang dapat tumingin. Hindi kami magbibigay ng parusa. Lumapit sa PAO o sa abogado, sa pulis, at sa mga tulong na nasa ibaba. ${deathPenaltyNote.fil}`,
        en: `Because someone died, was seriously hurt, or was sexually abused, we won't assess this case. It may fall under robbery (Art. 293 and 294), but a lawyer should look at it. We won't give a penalty. Please go to PAO or a lawyer, the police, and the support listed below. ${deathPenaltyNote.en}`,
        hil: `Tungod kay may napatay, grabe nga nasakitan, ukon ginsekswal nga ginpang-abuso, indi namon susihon ini nga kaso. Mahimo nga mapasakop ini sa Robbery (Art. 293 kag 294), pero abogado ang dapat magtan-aw. Indi kami maghatag sang silot. Lapit sa PAO ukon sa abogado, sa pulis, kag sa mga bulig sa ubos. ${deathPenaltyNote.hil}`,
      },
      conditions: [
        unsureHarm
          ? "Hindi sigurado kung may namatay, malubhang nasaktan, o inabuso nang sekswal → hindi sinusuri; ire-refer sa abogado (Art. 294)."
          : "May namatay, malubhang nasaktan, o inabuso nang sekswal → hindi sinusuri; ire-refer sa abogado (Art. 294).",
      ],
      legalBasis: {
        law: "Revised Penal Code",
        article: "Art. 293, Art. 294",
        amendment: "RA 7659 (1993), Sec. 9; RA 9346 (2006)",
        sources: [sources.rpc_og, sources.ra7659, sources.ra9346],
      },
      nextSteps: robberySteps(true),
      uncertainty: { missing, unsupported: [robberyUnsupported], review: [robberyReview.art294Text] },
    };
  }

  if (a.owner === "shared") review.push(robberyReview.shared);
  if (a.consent === "entrusted") review.push(robberyReview.consent);

  const reachedViolence = a.manner === "violence";
  const reachedForce = a.manner === "force";
  const conditions: string[] = [];

  if (reachedViolence) {
    const shown = (["hurt", "threat", "weapon"] as const).filter((q) => a[q] === "yes");
    const connected = a.timing === "before" || a.timing === "during";
    if (a.hurt === "yes") review.push(robberyReview.injury);
    if (a.weapon === "yes") review.push(robberyReview.weapon);
    if (a.timing === "after") review.push(robberyReview.after);
    review.push(robberyReview.art294Text);

    const facts: Record<string, string> = {
      hurt: "May tinamaan, tinulak, o nasaktan",
      threat: "May nagbanta o nagpatakot",
      weapon: "May ipinakitang o ginamit na sandata",
    };
    for (const q of shown) conditions.push(`${facts[q]}.`);
    if (shown.length > 0 && connected)
      conditions.push(`Nangyari ito ${a.timing === "before" ? "bago" : "habang"} kinukuha ang gamit → maaaring Robbery (Art. 293 at 294).`);

    if (shown.length > 0 && connected) {
      return {
        ruleId: "robbery.violence.possible",
        status: "unsupported",
        barangay: false,
        headline: "Maaaring Robbery",
        provision: "Art. 293 at Art. 294, Revised Penal Code",
        statusNote: "Maaaring Robbery. Hindi kinakalkula ang parusa; kumonsulta sa PAO o sa abogado.",
        explain: {
          fil: `Batay sa mga sagot mo, maaaring Robbery ito (Art. 293 at 294): may ${join(shown.map((q) => ({ hurt: "dahas", threat: "pananakot", weapon: "sandatang ipinakita" })[q]), "fil")} sa tao na kaugnay ng pagkuha ng gamit. Hindi pa ito hatol; ang korte ang magpapasya. ${robberyNotComputed.fil} ${deathPenaltyNote.fil}`,
          en: `Based on your answers, this may be robbery (Art. 293 and 294): there was ${join(shown.map((q) => ({ hurt: "violence", threat: "intimidation", weapon: "a weapon shown" })[q]), "en")} toward a person in connection with taking the property. This is not a verdict; the court decides. ${robberyNotComputed.en} ${deathPenaltyNote.en}`,
          hil: `Pasad sa imo mga sabat, mahimo nga Robbery ini (Art. 293 kag 294): may ${join(shown.map((q) => ({ hurt: "kusog", threat: "pagpahadlok", weapon: "armas nga ginpakita" })[q]), "hil")} sa tawo nga kaangot sang pagkuha sang butang. Indi pa ini hatol; ang korte ang magapasya. ${robberyNotComputed.hil} ${deathPenaltyNote.hil}`,
        },
        conditions,
        legalBasis: {
          law: "Revised Penal Code",
          article: "Art. 293, Art. 294",
          amendment: "RA 7659 (1993), Sec. 9; RA 9346 (2006)",
          sources: [sources.rpc_og, sources.ra7659, sources.ra9346],
        },
        nextSteps: robberySteps(false),
        uncertainty: { missing, unsupported: [robberyUnsupported], review },
      };
    }
    return robberyUnclear(a, missing, review, conditions, "violence");
  }

  if (reachedForce) {
    const found = [a.entry, a.receptacle].filter((v): v is string => !!v && v in robberyForceCircumstances);
    review.push(robberyReview.buildingType, robberyReview.art299Wording);
    for (const key of found) conditions.push(`${robberyForceCircumstances[key].fact} → ${robberyForceCircumstances[key].articles}.`);
    if (a.entry === "ordinary" || a.entry === "noentry")
      conditions.push("Walang sinirang pasukan o paraan ng pagpasok na nakalista sa Art. 299 o 302.");
    if (a.receptacle === "none") conditions.push("Walang nakakandadong lalagyang pinilit buksan o tinangay.");

    if (found.length > 0) {
      const arts = found.map((k) => robberyForceCircumstances[k].articles);
      return {
        ruleId: "robbery.force.possible",
        status: "unsupported",
        barangay: false,
        headline: "Maaaring Robbery",
        provision: "Art. 293 at Art. 299 o 302, Revised Penal Code, ayon sa RA 10951",
        statusNote: "Maaaring Robbery. Hindi kinakalkula ang parusa; kumonsulta sa PAO o sa abogado.",
        explain: {
          fil: `Batay sa mga sagot mo, maaaring Robbery ito (Art. 293) sa pamamagitan ng pagpuwersa sa bagay, dahil ${join(found.map((k) => robberyForceCircumstances[k].fact.toLowerCase()), "fil")} (${join(arts, "fil")}). Magkaiba ang Art. 299 at 302 ayon sa uri ng gusali; hindi namin ito tinatanong dahil parusa lang ang naaapektuhan. Hindi pa ito hatol; ang korte ang magpapasya. ${robberyNotComputed.fil}`,
          en: `Based on your answers, this may be robbery (Art. 293) by force upon things (${join(arts, "en")}). Art. 299 and 302 differ by the type of building; we don't ask about it because it only affects the penalty. This is not a verdict; the court decides. ${robberyNotComputed.en}`,
          hil: `Pasad sa imo mga sabat, mahimo nga Robbery ini (Art. 293) paagi sa pagpuwersa sa butang (${join(arts, "hil")}). Magkalain ang Art. 299 kag 302 suno sa klase sang bilding; indi namon ini ginatanong kay silot lang ang maapektuhan. Indi pa ini hatol; ang korte ang magapasya. ${robberyNotComputed.hil}`,
        },
        conditions,
        legalBasis: {
          law: "Revised Penal Code",
          article: "Art. 293, Art. 299, Art. 302",
          amendment: "RA 10951 (2017), Secs. 79–80",
          sources: [sources.rpc_og, sources.ra10951_senate],
        },
        nextSteps: robberySteps(false),
        uncertainty: { missing, unsupported: [robberyUnsupported], review },
      };
    }
    return robberyUnclear(a, missing, review, conditions, "force");
  }

  return robberyUnclear(a, missing, review, conditions, "none");
}

// No violence, intimidation or qualifying force is shown (yet). Never a theft verdict either.
function robberyUnclear(a: Answers, missing: Missing[], review: string[], conditions: string[], path: "violence" | "force" | "none"): RuleResult {
  const noMeans = a.manner === "stealth" || a.manner === "found";
  if (noMeans) conditions.push("Walang dahas, pananakot, o pagsira na nabanggit → hindi lumilitaw na Robbery (Art. 293).");
  if (a.manner === "unsure") conditions.push("Hindi pa alam kung paano nakuha ang gamit.");
  if (path === "violence" && conditions.length === 0)
    conditions.push("Walang tiyak na dahas o pananakot na kaugnay ng pagkuha ang nasagot pa.");
  return {
    ruleId: noMeans ? "robbery.not-indicated" : "robbery.unclear",
    status: "unsupported",
    barangay: false,
    headline: noMeans ? "Hindi lumilitaw na Robbery batay sa mga sagot" : "Hindi pa malinaw kung Robbery",
    provision: "Art. 293, Revised Penal Code",
    statusNote: "Hindi kinakalkula ang parusa. Para sa Pagnanakaw o Estafa, piliin ang “Palitan”.",
    explain: noMeans
      ? {
          fil: `Batay sa mga sagot mo, walang dahas, pananakot sa tao, o pagsira na nabanggit, kaya hindi lumilitaw na Robbery ito (Art. 293). Maaaring Pagnanakaw ito (Art. 308); sa assessment, piliin ang “Palitan” at ang Pagnanakaw. ${robberyNotComputed.fil}`,
          en: `Based on your answers, no violence, intimidation of a person, or breaking was mentioned, so this doesn't appear to be robbery (Art. 293). It may be theft (Art. 308); in the assessment, choose “Palitan” and then Theft. ${robberyNotComputed.en}`,
          hil: `Pasad sa imo mga sabat, wala sing kusog, pagpahadlok sa tawo, ukon pagguba nga natalaan, gani wala makita nga Robbery ini (Art. 293). Mahimo nga Pagpanakaw ini (Art. 308); sa assessment, pilia ang “Palitan” kag ang Pagpanakaw. ${robberyNotComputed.hil}`,
        }
      : {
          fil: `Hindi pa malinaw kung Robbery ito (Art. 293). Kailangan pa ng mga detalyeng nakalista sa itaas. Hindi namin ginagawang patunay ang sagot na “Hindi sigurado”, at ang sirang kandado o gamit lang ay hindi agad nagpapasya. ${robberyNotComputed.fil}`,
          en: `It isn't clear yet whether this is robbery (Art. 293). We need the details listed above. We don't treat “Not sure” as proof, and a broken lock or damaged item alone doesn't decide it. ${robberyNotComputed.en}`,
          hil: `Wala pa kapat-od kon Robbery ini (Art. 293). Kinahanglan pa ang mga detalye nga nakalista sa ibabaw. Indi namon ginahimo nga pamatuod ang sabat nga “Indi sigurado”, kag ang nabuak nga kandado ukon butang lang indi dayon nagapasya. ${robberyNotComputed.hil}`,
        },
    conditions,
    legalBasis: { law: "Revised Penal Code", article: "Art. 293", sources: [sources.rpc_og] },
    nextSteps: robberySteps(false),
    uncertainty: { missing, unsupported: [robberyUnsupported], review },
  };
}

const units: Record<Lang, Record<keyof Duration, [string, string]>> = {
  fil: { y: ["taon", "taon"], m: ["buwan", "buwan"], d: ["araw", "araw"] },
  en: { y: ["year", "years"], m: ["month", "months"], d: ["day", "days"] },
  hil: { y: ["tuig", "tuig"], m: ["bulan", "bulan"], d: ["adlaw", "adlaw"] },
};

function formatUnit(n: number, key: keyof Duration, lang: Lang) {
  const [one, many] = units[lang][key];
  const word = n === 1 ? one : many;
  if (lang === "hil") return `${n} ka ${word}`;
  // "na" linker after apat, anim, siyam
  if (lang === "fil" && [4, 6, 9].includes(n % 10) && n < 10) return `${n} na ${word}`;
  return `${n} ${word}`;
}

export function formatDuration(d: Duration, lang: Lang = "fil") {
  const parts = (["y", "m", "d"] as const)
    .filter((k) => d[k])
    .map((k) => formatUnit(d[k]!, k, lang));
  return join(parts, lang);
}

export function formatRange(min: Duration, max: Duration, lang: Lang = "fil") {
  return `${formatDuration(min, lang)} ${toWord[lang]} ${formatDuration(max, lang)}`;
}
