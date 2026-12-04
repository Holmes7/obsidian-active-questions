import type { Moment } from "moment";
import type MomentLib from "moment";
import { moment, normalizePath } from "obsidian";

/**
 * obsidian.d.ts types its `moment` export as the bare module namespace, which
 * is not callable under esModuleInterop. The runtime value is the full moment
 * function, so cast once at this boundary and stay typed everywhere else.
 */
const m = moment as unknown as typeof MomentLib;

type MomentDate = Moment;

export { type MomentDate };

/** Today, in the local timezone. */
export function todayDate(): MomentDate {
  return m();
}

/** Vault path of the daily note for a date, e.g. "daily-notes/2026-12-05.md". */
export function dailyNotePath(folder: string, date: MomentDate, format: string): string {
  const trimmed = folder.replace(/\/+$/, "");
  const name = `${date.format(format)}.md`;
  return normalizePath(trimmed === "" ? name : `${trimmed}/${name}`);
}

/**
 * Parse a note filename stem as a daily note date. Round-trips through the
 * format so partial or sloppy matches never count. Returns null for any note
 * that is not a daily note.
 */
export function parseNoteDate(stem: string, format: string): MomentDate | null {
  const parsed = m(stem, format, true);
  if (!parsed.isValid() || parsed.format(format) !== stem) return null;
  return parsed;
}

/** The dates a heatmap spans: oldest first, `end` last. */
export function heatRange(end: MomentDate, days: number): MomentDate[] {
  const range: MomentDate[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    range.push(end.clone().subtract(offset, "days"));
  }
  return range;
}

/** The filename without folder and extension, e.g. "2026-12-05". */
export function noteStem(sourcePath: string): string {
  const base = sourcePath.split("/").pop() ?? sourcePath;
  return base.replace(/\.md$/i, "");
}

/**
 * The date a block binds to: the host daily note's date when the note is a
 * daily note, otherwise today's local date.
 */
export function resolveBlockDate(sourcePath: string, dateFormat: string): MomentDate {
  return parseNoteDate(noteStem(sourcePath), dateFormat) ?? m();
}
