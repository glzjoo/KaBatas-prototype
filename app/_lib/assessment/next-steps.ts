import type { NextStep, Result } from "./types";

export type Role = "victim" | "accused" | "general";

export const roles: { id: Role; label: string }[] = [
  { id: "victim", label: "Ako ang naagrabyado" },
  { id: "accused", label: "Ako ang inirereklamo" },
  { id: "general", label: "Nagtatanong lang" },
];

// The engine's own next steps are written for the person who was wronged. Steps for the
// other roles only use facts the engine already decided (status, barangay) and the
// Constitution's Art. III, Sec. 12; they never add case details the user didn't give.
export function nextStepsFor(result: Result, role: Role): NextStep[] {
  if (role === "victim") return result.nextSteps.filter((s) => !s.href);

  if (role === "general") {
    return [
      {
        title: "Basahin ang orihinal na teksto ng batas",
        detail: "Nasa ibaba ang mga link sa mismong batas na pinagbatayan ng resultang ito.",
      },
      {
        title: "Para sa totoong kaso, kumonsulta",
        detail: "Pangkalahatang impormasyon lang ito. Iba-iba ang bawat kaso, kaya lumapit sa PAO o IBP kung may partikular na sitwasyon.",
      },
    ];
  }

  const steps: NextStep[] = [];

  if (result.status === "civil") {
    steps.push(
      {
        title: "Hindi ka makukulong dahil lang sa utang",
        detail: "Pero maaari ka pa ring singilin sa barangay o sa korte para mabayaran ito (Konstitusyon, Art. III, Sec. 20).",
      },
      {
        title: "Isulat ang anumang kasunduan sa pagbabayad",
        detail: "Kung magkasundo kayo sa halaga o petsa, gawin itong nakasulat at may kopya kayong dalawa.",
      },
    );
  } else if (result.status === "exempt") {
    steps.push({
      title: "Walang kasong kriminal, pero may sibil na pananagutan",
      detail: "Ayon sa Art. 332, maaari pa ring hingin na ibalik ang gamit o bayaran ang halaga nito.",
    });
  } else if (result.status !== "pending-data") {
    steps.push({
      title: "Alamin ang iyong mga karapatan",
      detail:
        "Kung iniimbestigahan ka, may karapatan kang manahimik at magkaroon ng abogado; kung hindi mo kaya, bibigyan ka nito (Konstitusyon, Art. III, Sec. 12).",
    });
  }

  if (result.barangay) {
    steps.push({
      title: "Dumalo kapag ipinatawag sa barangay",
      detail: "Sa ganitong kaso, sa Lupong Tagapamayapa muna sinusubukang ayusin ang usapan bago umabot sa korte (RA 7160, Sec. 408).",
    });
  }

  steps.push(
    {
      title: "Huwag balewalain ang anumang subpoena o patawag",
      detail: "Basahin ang petsa at lugar, at ipakita ito agad sa abogado.",
    },
    {
      title: "Itabi ang mga dokumento at mensahe",
      detail: "Resibo, kasunduan, o chat na makakatulong ipaliwanag ang iyong panig.",
    },
  );

  return steps;
}
