import { Notice, Setting } from "obsidian";
import { HISTORY_MAX, HISTORY_MIN, HEATMAP_BLOCK_SNIPPET, QUESTIONS_BLOCK_SNIPPET } from "./data";
import type { SettingsHost } from "./settings";

export function addBasicsSection(container: HTMLElement, host: SettingsHost): void {
  addHistoryLength(container, host);
  addDailyNoteFolder(container, host);
  addDateFormat(container, host);
  addSnippets(container);
}

function addHistoryLength(container: HTMLElement, host: SettingsHost): void {
  const settings = host.settings;
  const setting = new Setting(container)
    .setName("Heatmap length")
    .setDesc(`Days shown per question. Range ${String(HISTORY_MIN)}\u2013${String(HISTORY_MAX)}.`);
  const row = setting.controlEl.createDiv("aq-slider-row");
  const slider = row.createEl("input", { type: "range", cls: "aq-slider" });
  slider.min = String(HISTORY_MIN);
  slider.max = String(HISTORY_MAX);
  slider.value = String(settings.historyLength);
  const label = row.createSpan({ text: String(settings.historyLength) });
  slider.addEventListener("input", () => {
    const parsed = Number(slider.value);
    settings.historyLength = Number.isNaN(parsed) ? settings.historyLength : parsed;
    void host.saveSettings();
    label.textContent = String(settings.historyLength);
  });
}

function addDailyNoteFolder(container: HTMLElement, host: SettingsHost): void {
  new Setting(container)
    .setName("Daily note folder")
    .setDesc("Folder that holds the daily notes. Prefilled from the core Daily notes plugin.")
    .addText((text) =>
      text
        .setPlaceholder("daily-notes")
        .setValue(host.settings.dailyNoteFolder)
        .onChange((value) => {
          host.settings.dailyNoteFolder = value.trim();
          void host.saveSettings();
        }),
    );
}

function addDateFormat(container: HTMLElement, host: SettingsHost): void {
  new Setting(container)
    .setName("Date format")
    .setDesc("Moment format of the daily note filename. Must match the core Daily notes setting.")
    .addText((text) =>
      text
        .setPlaceholder("YYYY-MM-DD")
        .setValue(host.settings.dateFormat)
        .onChange((value) => {
          host.settings.dateFormat = value.trim();
          void host.saveSettings();
        }),
    );
}

function addSnippets(container: HTMLElement): void {
  new Setting(container).setName("Template snippets").setHeading();
  addSnippetSetting(container, "Questions block", "Renders the questions with score buttons.", QUESTIONS_BLOCK_SNIPPET);
  addSnippetSetting(container, "Heatmap block", "Renders the history heatmap.", HEATMAP_BLOCK_SNIPPET);
}

function addSnippetSetting(container: HTMLElement, name: string, desc: string, snippet: string): void {
  new Setting(container)
    .setName(name)
    .setDesc(desc)
    .addButton((button) =>
      button.setButtonText("Copy").onClick(() => {
        void navigator.clipboard.writeText(`${snippet}\n`);
        new Notice("Copied to clipboard");
      }),
    );
}
