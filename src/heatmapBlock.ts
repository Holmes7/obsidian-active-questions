import { TFile } from "obsidian";
import type { App } from "obsidian";
import { scoreBand } from "./colors";
import { dailyNotePath, resolveBlockDate } from "./dates";
import type { MomentDate } from "./dates";
import type { Question } from "./data";
import { readScore } from "./frontmatter";
import type { SettingsHost } from "./settings";

/** One day's cell in a question's heatmap row. */
interface HeatCell {
  date: MomentDate;
  score: number | null;
}

/** The dates the heatmap spans: oldest first, `end` last. */
export function heatRange(end: MomentDate, days: number): MomentDate[] {
  const range: MomentDate[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    range.push(end.clone().subtract(offset, "days"));
  }
  return range;
}

/** Read one question's scores across the range, straight from the cache. */
function collectCells(app: App, host: SettingsHost, id: string, range: MomentDate[]): HeatCell[] {
  const { dailyNoteFolder, dateFormat } = host.settings;
  return range.map((date) => {
    const path = dailyNotePath(dailyNoteFolder, date, dateFormat);
    const file = app.vault.getAbstractFileByPath(path);
    return { date, score: file instanceof TFile ? readScore(app, file, id) : null };
  });
}

function cellTitle(cell: HeatCell): string {
  const date = cell.date.format("ddd, MMM D YYYY");
  return cell.score === null ? `${date} \u2014 no answer` : `${date} \u2014 ${String(cell.score)}/10`;
}

function renderBox(row: HTMLElement, cell: HeatCell): void {
  const band = cell.score === null ? "aq-heat-empty" : `aq-band-${String(scoreBand(cell.score))}`;
  const box = row.createEl("div", { cls: `aq-heat-box ${band}` });
  box.title = cellTitle(cell);
}

function renderRow(heatmap: HTMLElement, host: SettingsHost, question: Question, range: MomentDate[]): HTMLElement {
  const row = heatmap.createEl("div", { cls: "aq-heat-row" });
  const label = row.createEl("div", { cls: "aq-heat-label", text: question.id });
  label.title = question.text;
  const boxes = row.createEl("div", { cls: "aq-heat-boxes" });
  for (const cell of collectCells(host.app, host, question.id, range)) {
    renderBox(boxes, cell);
  }
  return label;
}

/**
 * Size the id column to the widest id, then start scrolled to the newest end,
 * so the current day is visible first when the range overflows.
 */
function layoutHeatmap(heatmap: HTMLElement, labels: HTMLElement[]): void {
  window.requestAnimationFrame(() => {
    let width = 0;
    for (const label of labels) {
      width = Math.max(width, label.scrollWidth);
    }
    heatmap.style.setProperty("--aq-label-w", `${String(Math.min(width + 2, 180))}px`);
    window.requestAnimationFrame(() => {
      heatmap.scrollLeft = heatmap.scrollWidth;
    });
  });
}

/**
 * Render the ```daily-heatmap``` block: one row of day boxes per question,
 * ending at the host note's date when it is a daily note, else today.
 */
export function renderHeatmapBlock(el: HTMLElement, host: SettingsHost, sourcePath: string): void {
  el.addClass("aq-block");
  el.empty();
  if (host.settings.questions.length === 0) {
    el.createEl("p", {
      cls: "aq-block-empty",
      text: "No questions configured. Add some in Settings \u2192 Active Questions.",
    });
    return;
  }
  const end = resolveBlockDate(sourcePath, host.settings.dateFormat);
  const range = heatRange(end, host.settings.historyLength);
  const wrap = el.createEl("div", { cls: "aq-heat-wrap" });
  const heatmap = wrap.createEl("div", { cls: "aq-heatmap" });
  const labels: HTMLElement[] = [];
  for (const question of host.settings.questions) {
    labels.push(renderRow(heatmap, host, question, range));
  }
  layoutHeatmap(heatmap, labels);
}
