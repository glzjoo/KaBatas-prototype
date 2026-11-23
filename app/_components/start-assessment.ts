import { classify } from "../_lib/assessment/classify";
import { clearAssessment, writeScenario } from "../_lib/assessment/storage";
import type { OffenseId } from "../_lib/assessment/types";

type Navigate = (href: string) => void;

const isOffense = (v: unknown): v is OffenseId | null => v === null || v === "theft" || v === "estafa" || v === "noise";

/** Asks /api/classify, with the story in the request body. If the request fails, classifies locally. */
async function classifyScenario(text: string): Promise<OffenseId | null> {
  try {
    const response = await fetch("/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (response.ok) {
      const { offense } = (await response.json()) as { offense?: unknown };
      if (isOffense(offense)) return offense;
    }
  } catch {
    // Offline or server error: the keyword matcher below needs no network.
  }
  return classify(text);
}

/**
 * Starts a new assessment from a free-text story. The story stays in sessionStorage and the
 * request body (CLAUDE.md); the URL carries only the offense and a one-off id that makes Next.js
 * show a fresh flow for each new story.
 */
export async function startAssessment(text: string, navigate: Navigate) {
  const scenario = text.trim();
  clearAssessment();
  writeScenario(scenario);
  const offense = await classifyScenario(scenario);
  const id = Date.now().toString(36);
  navigate(offense ? `/assessment?o=${offense}&via=keyword&step=0&n=${id}` : `/assessment?u=1&n=${id}`);
}
