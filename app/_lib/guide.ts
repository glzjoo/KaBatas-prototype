import { sources } from "./assessment/offenses";
import type { OffenseId, Source } from "./assessment/types";

/** "Paano ito gumagana" steps, shown in the Gabay panel and on /batas. */
export const howItWorks = [
  { title: "Ilarawan", body: "Isulat ang nangyari — Filipino o English." },
  { title: "Sagutin ang ilang tanong", body: "Tungkol sa nangyari, sa kumuha, at sa halaga." },
  { title: "Makuha ang parusa", body: "May sipi sa batas at susunod na hakbang." },
];

/** Official texts behind each covered offense (the same ones the rules engine cites). */
export const offenseSources: Record<OffenseId, Source[]> = {
  theft: [sources.ra10951, sources.rpc],
  estafa: [sources.ra10951, sources.rpc],
  noise: [], // ordinance text not yet verified
};

/** Section anchors on /batas, so links from the shell and the page stay in sync. */
export const lawsHref = {
  page: "/batas",
  howItWorks: "/batas#paano",
  coverage: "/batas#saklaw",
  review: "/batas#pagsusuri",
  about: "/batas#tungkol",
  offense: (id: OffenseId) => `/batas#${id}`,
};
