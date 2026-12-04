import type { App } from "obsidian";

/**
 * One tracked question. `id` is the frontmatter key, so it stays stable when
 * the text is renamed and past scores keep matching.
 */
export interface Question {
  id: string;
  text: string;
}

export interface ActiveQuestionsSettings {
  questions: Question[];
  historyLength: number;
  dailyNoteFolder: string;
  dateFormat: string;
}

export const HISTORY_MIN = 14;
export const HISTORY_MAX = 100;
export const HISTORY_DEFAULT = 30;

export const DEFAULT_QUESTIONS: Question[] = [
  { id: "exercise", text: "Did I do my best at exercise?" },
  { id: "piano", text: "Did I do my best at piano?" },
  { id: "work", text: "Did I do my best at work?" },
];

/** Markdown that turns a note into the interactive questions widget. */
export const QUESTIONS_BLOCK_SNIPPET = "```daily-questions\n```";

/** Markdown that turns a note into the history heatmap. */
export const HEATMAP_BLOCK_SNIPPET = "```daily-heatmap\n```";

/** Turn free text into a short id usable as a frontmatter key. */
export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "")
    .slice(0, 40);
}

/** Return `base`, or `base-2`, `base-3`, ... until it is free in `taken`. */
export function uniqueId(base: string, taken: readonly string[]): string {
  const stem = base === "" ? "question" : base;
  const used = new Set(taken);
  if (!used.has(stem)) return stem;
  let n = 2;
  while (used.has(`${stem}-${String(n)}`)) n += 1;
  return `${stem}-${String(n)}`;
}

/** Keep the heatmap length inside the supported range. */
export function clampHistoryLength(value: number): number {
  return Math.min(Math.max(Math.round(value), HISTORY_MIN), HISTORY_MAX);
}

/** Return `value` when it is a string, otherwise `fallback`. */
export function pickString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

/** Return `value` when it is a non-empty string, otherwise `fallback`. */
export function pickNonEmptyString(value: unknown, fallback: string): string {
  return typeof value === "string" && value !== "" ? value : fallback;
}

/** Return `value` when it is a number, otherwise `fallback`. */
export function pickNumber(value: unknown, fallback: number): number {
  return typeof value === "number" ? value : fallback;
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** Clean one saved question. Returns null when the entry has no content. */
function sanitizeQuestionItem(item: unknown): Question | null {
  if (typeof item !== "object" || item === null) return null;
  const record = item as Record<string, unknown>;
  const text = readString(record.text).trim();
  const rawId = readString(record.id).trim();
  if (text === "" && rawId === "") return null;
  return { id: rawId === "" ? slugify(text) : rawId, text };
}

function isQuestion(item: Question | null): item is Question {
  return item !== null;
}

/** Clean saved question data. Unknown shapes fall back to the defaults. */
export function sanitizeQuestions(raw: unknown): Question[] {
  if (!Array.isArray(raw)) return DEFAULT_QUESTIONS.map((question) => ({ ...question }));
  const items = raw.map(sanitizeQuestionItem).filter(isQuestion);
  const ids: string[] = [];
  return items.map((item) => {
    const id = uniqueId(item.id, ids);
    ids.push(id);
    return { id, text: item.text };
  });
}

interface CoreDailyNotesOptions {
  folder?: unknown;
  format?: unknown;
}

interface InternalPluginsLike {
  getPluginById?(id: string): unknown;
}

/**
 * Read the daily note options from the core Daily notes plugin. Not part of
 * the public API, so every access is guarded.
 */
function readCoreDailyNotesOptions(app: App): CoreDailyNotesOptions | undefined {
  const internals = (app as unknown as { internalPlugins?: InternalPluginsLike }).internalPlugins;
  const plugin = internals?.getPluginById?.("daily-notes");
  return (plugin as { instance?: { options?: CoreDailyNotesOptions } } | undefined)?.instance?.options;
}

/**
 * Read the daily note folder and date format from the core Daily notes plugin,
 * with the same defaults the core plugin itself uses as a fallback.
 */
export function readCoreDailyNotesConfig(app: App): { folder: string; format: string } {
  const options = readCoreDailyNotesOptions(app);
  return {
    folder: pickNonEmptyString(options?.folder, "daily-notes"),
    format: pickNonEmptyString(options?.format, "YYYY-MM-DD"),
  };
}
