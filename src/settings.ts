import { Notice, PluginSettingTab, Setting, setIcon } from "obsidian";
import type { App, Plugin } from "obsidian";
import type { ActiveQuestionsSettings, Question } from "./data";
import { slugify, uniqueId } from "./data";
import { addBasicsSection } from "./settingsBasics";

/**
 * The host the tab writes through. The plugin class implements it, so the tab
 * never imports the plugin class itself.
 */
export interface SettingsHost extends Plugin {
  settings: ActiveQuestionsSettings;
  saveSettings(): Promise<void>;
}

export class ActiveQuestionsSettingTab extends PluginSettingTab {
  private pendingFocus: number | undefined;

  constructor(
    app: App,
    private readonly host: SettingsHost,
  ) {
    super(app, host);
  }

  /**
   * Called by Obsidian when the tab opens. Delegates to render(); every
   * internal refresh also goes through render(), so the deprecated base
   * method is never referenced inside this plugin.
   */
  public override display(): void {
    this.render();
  }

  private render(): void {
    const container = this.containerEl;
    container.empty();
    new Setting(container).setName("Active Questions").setHeading();
    this.addQuestionsSection(container);
    addBasicsSection(container, this.host);
    this.focusPendingRow();
  }

  private addQuestionsSection(container: HTMLElement): void {
    new Setting(container).setName("Questions").setHeading();
    const list = container.createDiv("aq-question-list");
    this.host.settings.questions.forEach((_, index) => {
      this.addQuestionRow(list, index);
    });
    new Setting(container).addButton((button) =>
      button.setButtonText("Add question").onClick(() => {
        this.addQuestion();
      }),
    );
  }

  private addQuestion(): void {
    this.host.settings.questions.push({ id: "", text: "" });
    this.pendingFocus = this.host.settings.questions.length - 1;
    void this.saveAndRedisplay();
  }

  private addQuestionRow(list: HTMLElement, index: number): void {
    const question = this.host.settings.questions[index];
    if (!question) return;
    const row = list.createDiv("aq-question-row");
    this.addQuestionInputs(row, question, index);
    this.addRowActions(row, index);
  }

  private addQuestionInputs(row: HTMLElement, question: Question, index: number): void {
    const textRow = row.createDiv("aq-question-text-row");
    const textInput = textRow.createEl("input", {
      type: "text",
      cls: "aq-question-text",
      placeholder: "Did I do my best at \u2026?",
    });
    textInput.value = question.text;
    const idRow = row.createDiv("aq-question-id-row");
    idRow.createSpan({ text: "id", cls: "aq-question-id-label" });
    const idInput = idRow.createEl("input", { type: "text", cls: "aq-question-id", placeholder: "auto" });
    idInput.value = question.id;
    idRow.createSpan({ text: "frontmatter key \u2014 changing it starts a new history" });
    let idTouched = idInput.value !== "" && idInput.value !== slugify(question.text);

    textInput.addEventListener("input", () => {
      question.text = textInput.value;
      if (!idTouched) {
        question.id = uniqueId(slugify(question.text), this.otherIds(index));
        idInput.value = question.id;
      }
      void this.host.saveSettings();
    });
    idInput.addEventListener("input", () => {
      idTouched = idInput.value !== slugify(question.text);
      question.id = idInput.value.trim();
      if (this.isDuplicateId(question.id, index)) {
        new Notice(`id "${idInput.value}" is already used by another question`);
      }
      void this.host.saveSettings();
    });
  }

  private addRowActions(row: HTMLElement, index: number): void {
    const actions = row.createDiv("aq-question-actions");
    this.addActionButton(actions, "chevron-up", "Move up", () => {
      this.moveQuestion(index, index - 1);
    });
    this.addActionButton(actions, "chevron-down", "Move down", () => {
      this.moveQuestion(index, index + 1);
    });
    this.addActionButton(actions, "trash-2", "Delete", () => {
      this.removeQuestion(index);
    });
  }

  private addActionButton(
    parent: HTMLElement,
    icon: Parameters<typeof setIcon>[1],
    label: string,
    onClick: () => void,
  ): void {
    const button = parent.createEl("button", { cls: "clickable-icon", attr: { "aria-label": label } });
    setIcon(button, icon);
    button.addEventListener("click", onClick);
  }

  private moveQuestion(from: number, to: number): void {
    const questions = this.host.settings.questions;
    const moving = questions[from];
    if (!moving || to < 0 || to >= questions.length) return;
    questions.splice(from, 1);
    questions.splice(to, 0, moving);
    void this.saveAndRedisplay();
  }

  private removeQuestion(index: number): void {
    this.host.settings.questions.splice(index, 1);
    void this.saveAndRedisplay();
  }

  private otherIds(index: number): string[] {
    return this.host.settings.questions
      .filter((_, i) => i !== index)
      .map((question) => question.id)
      .filter((id) => id !== "");
  }

  private isDuplicateId(id: string, index: number): boolean {
    return id !== "" && this.otherIds(index).includes(id);
  }

  private saveAndRedisplay(): Promise<void> {
    return this.host.saveSettings().then(() => {
      this.render();
    });
  }

  private focusPendingRow(): void {
    if (this.pendingFocus === undefined) return;
    const input = this.containerEl.querySelectorAll<HTMLInputElement>("input.aq-question-text")[this.pendingFocus];
    this.pendingFocus = undefined;
    if (input) input.focus();
  }
}
