import { TFile } from "obsidian";
import type { App } from "obsidian";
import { scoreBand } from "./colors";
import { dailyNotePath, heatRange, resolveBlockDate, todayDate } from "./dates";
import type { MomentDate } from "./dates";
import type { Question } from "./data";
import { readScore } from "./frontmatter";
import { addLegend, addMonthsRow } from "./heatFrame";
import type { SettingsHost } from "./settings";
import { attachTooltip, hideTip } from "./tooltip";

/** One day's cell in a question's heatmap row. */
export interface HeatCell {
  date: MomentDate;
  file: TFile | null;
  score: number | null;
}

/** Read one question's scores across the range, straight from the cache. */
export function collectCells(app: App, host: SettingsHost, id: string, range: readonly MomentDate[]): HeatCell[] {
  const { dailyNoteFolder, dateFormat } = host.settings;
  return range.map((date) => {
    const path = dailyNotePath(dailyNoteFolder, date, dateFormat);
    const file = app.vault.getAbstractFileByPath(path);
    const note = file instanceof TFile ? file : null;
    return { date, file: note, score: note === null ? null : readScore(app, note, id) };
  });
}

function cellTooltip(cell: HeatCell): string {
  const date = cell.date.format("ddd, MMM D YYYY");
  return cell.score === null ? `${date} \u2014 no answer` : `${date} \u2014 ${String(cell.score)}/10`;
}

function renderBox(boxes: HTMLElement, wrap: HTMLElement, host: SettingsHost, cell: HeatCell, isToday: boolean): void {
  const band = cell.score === null ? "aq-heat-empty" : `aq-band-${String(scoreBand(cell.score))}`;
  const box = boxes.createEl("div", { cls: `aq-heat-box ${band}` });
  if (isToday) box.addClass("aq-today");
  attachTooltip(box, wrap, cellTooltip(cell));
  const file = cell.file;
  if (file === null) return;
  box.addClass("aq-heat-clickable");
  box.addEventListener("click", () => {
    hideTip();
    void host.app.workspace.getLeaf(false).openFile(file);
  });
}

/** Average of the answered days, colored by its band. */
function addAverage(row: HTMLElement, wrap: HTMLElement, cells: readonly HeatCell[]): void {
  const scores = cells.flatMap((cell) => (cell.score === null ? [] : [cell.score]));
  const average = scores.length === 0 ? null : scores.reduce((sum, value) => sum + value, 0) / scores.length;
  const text = average === null ? "\u2013" : Number.isInteger(average) ? String(average) : average.toFixed(1);
  const avg = row.createEl("span", { cls: "aq-heat-avg", text });
  if (average !== null) avg.addClass(`aq-band-text-${String(scoreBand(average))}`);
  attachTooltip(avg, wrap, "Average of the days shown");
}

function renderRow(
  heatmap: HTMLElement,
  wrap: HTMLElement,
  host: SettingsHost,
  question: Question,
  range: readonly MomentDate[],
  today: MomentDate,
): HTMLElement {
  const row = heatmap.createEl("div", { cls: "aq-heat-row" });
  const label = row.createEl("div", { cls: "aq-heat-label", text: question.text });
  attachTooltip(label, wrap, question.text);
  const boxes = row.createEl("div", { cls: "aq-heat-boxes" });
  const cells = collectCells(host.app, host, question.id, range);
  cells.forEach((cell) => {
    renderBox(boxes, wrap, host, cell, cell.date.isSame(today, "day"));
  });
  addAverage(row, wrap, cells);
  return label;
}

/**
 * Size the label column to the widest label, then start scrolled to the newest
 * end, so the current day is visible first when the range overflows.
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
 * Render the ```daily-heatmap``` block: month labels, one row of day boxes per
 * question, band averages and a legend, ending at the host note's date when it
 * is a daily note, else today.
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
  heatmap.addEventListener("scroll", hideTip, { passive: true });
  addMonthsRow(heatmap, range);
  const today = todayDate();
  const labels: HTMLElement[] = [];
  for (const question of host.settings.questions) {
    labels.push(renderRow(heatmap, wrap, host, question, range, today));
  }
  addLegend(wrap);
  layoutHeatmap(heatmap, labels);
}
