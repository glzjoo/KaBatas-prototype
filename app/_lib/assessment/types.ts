export type OffenseId = "theft" | "estafa" | "robbery";
export type Via = "keyword" | "manual";
export type Lang = "fil" | "en" | "hil";
export type LocalizedText = Record<Lang, string>;
export type Answers = Record<string, string>;

type Choice = { value: string; label: LocalizedText; hint?: LocalizedText };

export type Question = {
  id: string;
  title: LocalizedText;
  help: LocalizedText;
  why: LocalizedText;
  summaryLabel: LocalizedText;
  choices: Choice[];
  when?: (a: Answers) => boolean;
};

export type Offense = {
  id: OffenseId;
  name: LocalizedText;
  ref: string;
  description: string;
  definition: LocalizedText;
  questions: Question[];
};

export type Duration = { y?: number; m?: number; d?: number };

export type Bracket = {
  value: string;
  ruleId: string;
  label: string;
  clause: string;
  penaltyName: string;
  min: Duration;
  max: Duration;
  // In centavos, whole numbers only: the statute's "over" and "does not exceed" amounts.
  over: number;
  upTo: number;
  // RA 7160, Sec. 408
  barangayEligible: boolean;
};

export type Source = { title: string; detail: string; url: string };

export type NextStep = { title: string; detail: string; href?: string; hrefLabel?: string };

export type Status =
  | "penalty" // a single statutory range
  | "table" // value unknown → show all brackets
  | "civil" // not a crime; civil matter
  | "exempt" // Art. 332: civil liability only
  | "out-of-scope" // likely a different offense not in the dataset
  | "pending-data" // offense recognised, verified penalty data not yet loaded
  | "unsupported"; // offense recognised, but the rules don't compute its penalty (e.g. Art. 310's increase)

export type Uncertainty = {
  missing: { fact: string; effect: string }[];
  unsupported: string[];
  // Not yet confirmed by a lawyer.
  review: string[];
};

export type Result = {
  ruleId: string;
  status: Status;
  offenseId: OffenseId;
  offenseName: LocalizedText;
  via: Via;
  headline: string;
  provision: string;
  penalty?: { name: string; min: Duration; max: Duration; condition: string };
  table?: { label: string; penaltyName: string; min: Duration; max: Duration }[];
  statusNote?: string;
  explain: LocalizedText;
  answersUsed: { question: LocalizedText; answer: LocalizedText }[];
  conditions: string[];
  legalBasis: { law: string; article: string; amendment?: string; sources: Source[] };
  nextSteps: NextStep[];
  barangay: boolean;
  uncertainty: Uncertainty;
};
