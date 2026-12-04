import { Plugin } from "obsidian";
import type { ActiveQuestionsSettings } from "./data";
import {
  clampHistoryLength,
  HISTORY_DEFAULT,
  pickNonEmptyString,
  pickNumber,
  pickString,
  readCoreDailyNotesConfig,
  sanitizeQuestions,
} from "./data";
import type { SettingsHost } from "./settings";
import { ActiveQuestionsSettingTab } from "./settings";

export default class ActiveQuestionsPlugin extends Plugin implements SettingsHost {
  public override settings: ActiveQuestionsSettings = {
    questions: [],
    historyLength: HISTORY_DEFAULT,
    dailyNoteFolder: "",
    dateFormat: "",
  };

  public override async onload(): Promise<void> {
    await this.loadSettings();
    this.addSettingTab(new ActiveQuestionsSettingTab(this.app, this));
  }

  public async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  private async loadSettings(): Promise<void> {
    const saved = (await this.loadData()) as Partial<ActiveQuestionsSettings> | null;
    const core = readCoreDailyNotesConfig(this.app);
    this.settings = {
      questions: sanitizeQuestions(saved?.questions),
      historyLength: clampHistoryLength(pickNumber(saved?.historyLength, HISTORY_DEFAULT)),
      dailyNoteFolder: pickString(saved?.dailyNoteFolder, core.folder),
      dateFormat: pickNonEmptyString(saved?.dateFormat, core.format),
    };
  }
}
