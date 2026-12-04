import type { MomentDate } from "./dates";

/** Month labels above the rows, each at the first day of its month. */
export function addMonthsRow(heatmap: HTMLElement, range: readonly MomentDate[]): void {
  const row = heatmap.createEl("div", { cls: "aq-heat-months-row" });
  row.createEl("div", { cls: "aq-heat-label", attr: { "aria-hidden": "true" } });
  const cells = row.createEl("div", { cls: "aq-heat-boxes aq-heat-months" });
  for (const date of range) {
    cells.createEl("span", {
      cls: "aq-heat-month-cell",
      text: date.date() === 1 ? date.format("MMM") : "",
    });
  }
}

const LEGEND_BANDS: ReadonlyArray<{ band: string; label: string }> = [
  { band: "aq-band-1", label: "1\u20132" },
  { band: "aq-band-2", label: "3\u20134" },
  { band: "aq-band-3", label: "5\u20136" },
  { band: "aq-band-4", label: "7\u20138" },
  { band: "aq-band-5", label: "9\u201310" },
];

/** Color legend under the rows. */
export function addLegend(wrap: HTMLElement): void {
  const legend = wrap.createEl("div", { cls: "aq-heat-legend" });
  for (const { band, label } of LEGEND_BANDS) {
    addLegendChip(legend, band, label);
  }
  addLegendChip(legend, "aq-heat-empty", "no answer");
}

function addLegendChip(legend: HTMLElement, band: string, label: string): void {
  const chip = legend.createEl("span", { cls: "aq-heat-chip" });
  chip.createEl("span", { cls: `aq-heat-swatch ${band}` });
  chip.createEl("span", { cls: "aq-heat-chip-label", text: label });
}
