import { Plugin, debounce } from "obsidian";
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
import { todayDate } from "./dates";
import type { SettingsHost } from "./settings";
import { ActiveQuestionsSettingTab } from "./settings";
import { renderHeatmapBlock } from "./heatmapBlock";
import { renderQuestionsBlock } from "./questionsBlock";

/** How a rendered code block redraws itself, keyed by its container element. */
type LiveBlock = () => void;

export default class ActiveQuestionsPlugin extends Plugin implements SettingsHost {
  public override settings: ActiveQuestionsSettings = {
    questions: [],
    historyLength: HISTORY_DEFAULT,
    dailyNoteFolder: "",
    dateFormat: "",
  };

  private readonly liveBlocks = new Map<HTMLElement, LiveBlock>();
  private readonly refreshSoon = debounce(
    () => {
      this.refreshLiveBlocks();
    },
    300,
    true,
  );
  private lastDay = "";

  public override async onload(): Promise<void> {
    await this.loadSettings();
    this.lastDay = todayDate().format("YYYY-MM-DD");
    this.addSettingTab(new ActiveQuestionsSettingTab(this.app, this));
    this.registerMarkdownCodeBlockProcessor("daily-questions", (_source, el, ctx) => {
      this.renderTracked(el, () => {
        renderQuestionsBlock(el, this, ctx.sourcePath);
      });
    });
    this.registerMarkdownCodeBlockProcessor("daily-heatmap", (_source, el, ctx) => {
      this.renderTracked(el, () => {
        renderHeatmapBlock(el, this, ctx.sourcePath);
      });
    });
    this.registerEvent(
      this.app.metadataCache.on("changed", () => {
        this.refreshSoon();
      }),
    );
    this.registerInterval(
      window.setInterval(() => {
        this.onMinute();
      }, 60_000),
    );
  }

  public async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.refreshSoon();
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

  /** Render a block now and keep it refreshable while its note is alive. */
  private renderTracked(el: HTMLElement, render: LiveBlock): void {
    this.liveBlocks.set(el, render);
    render();
  }

  /** Re-render every block still connected to a visible note. */
  private refreshLiveBlocks(): void {
    this.pruneBlocks();
    for (const render of this.liveBlocks.values()) render();
  }

  private pruneBlocks(): void {
    for (const el of this.liveBlocks.keys()) {
      if (!el.isConnected) this.liveBlocks.delete(el);
    }
  }

  /**
   * Once a minute: drop blocks whose note closed, and after midnight rebind
   * the blocks that answer for "today", like the ones on a dashboard note.
   */
  private onMinute(): void {
    this.pruneBlocks();
    const day = todayDate().format("YYYY-MM-DD");
    if (day === this.lastDay) return;
    this.lastDay = day;
    for (const render of this.liveBlocks.values()) render();
  }
}
