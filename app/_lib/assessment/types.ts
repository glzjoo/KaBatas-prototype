export type OffenseId = "theft" | "estafa" | "noise";
export type Via = "keyword" | "manual";
export type Lang = "fil" | "en" | "hil";
export type LocalizedText = Record<Lang, string>;
export type Answers = Record<string, string>;

type Choice = { value: string; label: string; hint?: string };

export type Question = {
  id: string;
  title: string;
  help: string;
  /** Shown under "Bakit ito tinatanong?" */
  why: string;
  /** Short label for the assessment summary. */
  summaryLabel: string;
  choices: Choice[];
  /** Only asked when this returns true for the answers so far. */
  when?: (a: Answers) => boolean;
};

export type Offense = {
  id: OffenseId;
  name: LocalizedText;
  /** Short reference shown next to the name, e.g. "Art. 308". */
  ref: string;
  description: string;
  /** One-sentence plain-language meaning, paraphrased from the article itself. */
  definition: LocalizedText;
  questions: Question[];
};

/** Statutory duration; Art. 76 RPC periods. */
export type Duration = { y?: number; m?: number; d?: number };

export type Bracket = {
  value: string;
  ruleId: string;
  label: string;
  clause: string; // e.g. "Art. 309, par. 4"
  penaltyName: string;
  min: Duration;
  max: Duration;
  /** Max penalty ≤ 1 year → Katarungang Pambarangay may apply (RA 7160, Sec. 408). */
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

/**
 * Why a result is not final. The three kinds are kept apart because they call for different
 * actions: the user can supply missing facts, a later version may add a calculation, and only
 * a lawyer can confirm an interpretation.
 */
export type Uncertainty = {
  /** Facts the user said they don't know, and what each one could change. */
  missing: { fact: string; effect: string }[];
  /** Calculations these rules deliberately don't perform. */
  unsupported: string[];
  /** Legal interpretations used for this result that a lawyer has not reviewed yet. */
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
  answersUsed: { question: string; answer: string }[];
  conditions: string[];
  legalBasis: { law: string; article: string; amendment?: string; sources: Source[] };
  nextSteps: NextStep[];
  /** True when the case would go to the Lupong Tagapamayapa first (RA 7160, Sec. 408). */
  barangay: boolean;
  uncertainty: Uncertainty;
};
