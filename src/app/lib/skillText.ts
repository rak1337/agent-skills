import { useCallback, useEffect, useState } from "react";
import type { SkillText } from "@/lib/types";

const loaded = new Map<string, SkillText>();

/** A missing file comes back as index.html with status 200, so check the contents, not only the status. */
export async function fetchSkillText(id: string, signal?: AbortSignal): Promise<SkillText> {
  const response = await fetch(`/skill-text/${id}.json`, { signal });
  if (!response.ok) throw new Error(`Skill text returned ${response.status}`);
  const text = (await response.json()) as Partial<SkillText> | null;
  if (text?.id !== id || typeof text.body !== "string" || typeof text.content !== "string") {
    throw new Error("Skill text is not in the expected shape");
  }
  return text as SkillText;
}

/** Loads one skill's SKILL.md when `enabled`, and keeps it for the rest of the visit. */
export function useSkillText(id: string | undefined, enabled: boolean) {
  const [result, setResult] = useState<{ id: string; text?: SkillText } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!id || !enabled || loaded.has(id)) return;
    const controller = new AbortController();
    setResult(null);
    fetchSkillText(id, controller.signal).then(
      (text) => {
        loaded.set(id, text);
        if (!controller.signal.aborted) setResult({ id, text });
      },
      () => {
        if (!controller.signal.aborted) setResult({ id });
      },
    );
    return () => controller.abort();
  }, [id, enabled, attempt]);

  const text = id ? (loaded.get(id) ?? null) : null;
  return {
    text,
    failed: !text && result !== null && result.id === id,
    retry: useCallback(() => setAttempt((value) => value + 1), []),
  };
}
